import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import {
  extname,
  isAbsolute,
  join,
  relative,
  resolve,
} from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  constantTimeStringEqual,
  createIdempotentReplySender,
  extractIncomingMessages,
  sendWhatsAppThankYou,
  verifyWebhookSignature,
} from "./whatsapp.js";

const WEBHOOK_PATH = "/api/whatsapp/webhook";
const MAX_WEBHOOK_BODY_BYTES = 1024 * 1024;
const DIST_DIRECTORY = fileURLToPath(new URL("../dist/", import.meta.url));

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function sendText(response, status, message) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(message);
}

function sendJson(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

async function readRawBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;

    if (size > MAX_WEBHOOK_BODY_BYTES) {
      const error = new Error("Webhook payload is too large.");
      error.statusCode = 413;
      throw error;
    }

    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

async function serveStaticFile(requestUrl, response, method) {
  let pathname;

  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    sendText(response, 400, "Invalid URL path.");
    return;
  }

  const requestedPath = resolve(DIST_DIRECTORY, `.${pathname}`);
  const relativePath = relative(DIST_DIRECTORY, requestedPath);

  if (relativePath.startsWith("..") || isAbsolute(relativePath)) {
    sendText(response, 403, "Forbidden.");
    return;
  }

  let filePath = requestedPath;

  try {
    const fileInfo = await stat(filePath);

    if (fileInfo.isDirectory()) {
      filePath = join(filePath, "index.html");
    }

    const content = await readFile(filePath);
    const contentType =
      MIME_TYPES[extname(filePath).toLowerCase()] ?? "application/octet-stream";

    response.writeHead(200, { "Content-Type": contentType });
    response.end(method === "HEAD" ? undefined : content);
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "EISDIR") {
      throw error;
    }

    try {
      const indexHtml = await readFile(join(DIST_DIRECTORY, "index.html"));
      response.writeHead(200, { "Content-Type": MIME_TYPES[".html"] });
      response.end(method === "HEAD" ? undefined : indexHtml);
    } catch (indexError) {
      if (indexError.code !== "ENOENT") {
        throw indexError;
      }

      sendText(response, 503, "Build the frontend with npm run build first.");
    }
  }
}

export function createWhatsAppServer({
  env = process.env,
  sendReply = (message) => sendWhatsAppThankYou(message, { env }),
  logger = console,
} = {}) {
  const sendReplyOnce = createIdempotentReplySender(sendReply);

  return createServer((request, response) => {
    void handleRequest(request, response).catch((error) => {
      logger.error("Request handler failed:", error.message);

      if (!response.headersSent) {
        sendText(response, 500, "Internal server error.");
      } else {
        response.destroy();
      }
    });
  });

  async function handleRequest(request, response) {
    const requestUrl = new URL(request.url ?? "/", "http://localhost");

    if (requestUrl.pathname === "/healthz" && request.method === "GET") {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (requestUrl.pathname === WEBHOOK_PATH) {
      if (request.method === "GET") {
        handleWebhookVerification(requestUrl, response);
        return;
      }

      if (request.method === "POST") {
        await handleWebhookEvent(request, response);
        return;
      }

      response.setHeader("Allow", "GET, POST");
      sendText(response, 405, "Method not allowed.");
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      sendText(response, 405, "Method not allowed.");
      return;
    }

    await serveStaticFile(requestUrl, response, request.method);
  }

  function handleWebhookVerification(requestUrl, response) {
    const expectedToken = env.WHATSAPP_VERIFY_TOKEN;
    const providedToken = requestUrl.searchParams.get("hub.verify_token");

    if (!expectedToken) {
      sendText(response, 503, "WhatsApp webhook verification is not configured.");
      return;
    }

    if (
      requestUrl.searchParams.get("hub.mode") !== "subscribe" ||
      !constantTimeStringEqual(providedToken, expectedToken)
    ) {
      sendText(response, 403, "Webhook verification failed.");
      return;
    }

    sendText(
      response,
      200,
      requestUrl.searchParams.get("hub.challenge") ?? "",
    );
  }

  async function handleWebhookEvent(request, response) {
    const appSecret = env.WHATSAPP_APP_SECRET;

    if (!appSecret) {
      sendText(response, 503, "WhatsApp webhook signature validation is not configured.");
      return;
    }

    let rawBody;

    try {
      rawBody = await readRawBody(request);
    } catch (error) {
      sendText(response, error.statusCode ?? 400, error.message);
      return;
    }

    if (
      !verifyWebhookSignature(
        rawBody,
        request.headers["x-hub-signature-256"],
        appSecret,
      )
    ) {
      sendText(response, 401, "Invalid webhook signature.");
      return;
    }

    let payload;

    try {
      payload = JSON.parse(rawBody.toString("utf8"));
    } catch {
      sendText(response, 400, "Invalid JSON payload.");
      return;
    }

    if (payload.object !== "whatsapp_business_account") {
      sendJson(response, 200, { received: true });
      return;
    }

    const messages = extractIncomingMessages(payload).filter(
      (message) =>
        !env.WHATSAPP_PHONE_NUMBER_ID ||
        message.phoneNumberId === env.WHATSAPP_PHONE_NUMBER_ID,
    );

    try {
      for (const message of messages) {
        await sendReplyOnce(message);
      }
    } catch (error) {
      logger.error("WhatsApp auto-reply failed:", error.message);
      sendText(response, 502, "Unable to send WhatsApp auto-reply.");
      return;
    }

    sendJson(response, 200, { received: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const port = Number(process.env.PORT ?? 3000);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }

  const server = createWhatsAppServer();
  server.listen(port, "0.0.0.0", () => {
    console.log(`Yummy's Hub server listening on port ${port}.`);
  });
}
