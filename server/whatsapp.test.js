import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { after, test } from "node:test";
import { createWhatsAppServer } from "./index.js";
import {
  createIdempotentReplySender,
  extractIncomingMessages,
  sendWhatsAppThankYou,
  verifyWebhookSignature,
} from "./whatsapp.js";

test("validates Meta webhook signatures", () => {
  const body = Buffer.from('{"object":"whatsapp_business_account"}');
  const secret = "test-app-secret";
  const signature = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

  assert.equal(verifyWebhookSignature(body, signature, secret), true);
  assert.equal(verifyWebhookSignature(body, "sha256=invalid", secret), false);
  assert.equal(verifyWebhookSignature(body, signature, "wrong-secret"), false);
});

test("extracts incoming messages and ignores status-only changes", () => {
  const messages = extractIncomingMessages({
    object: "whatsapp_business_account",
    entry: [
      {
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: "phone-id" },
              messages: [
                { id: "message-id", from: "919999999999", type: "text" },
              ],
            },
          },
          {
            field: "messages",
            value: { statuses: [{ id: "sent-message-id", status: "delivered" }] },
          },
        ],
      },
    ],
  });

  assert.deepEqual(messages, [
    {
      id: "message-id",
      recipient: "919999999999",
      phoneNumberId: "phone-id",
      type: "text",
      replyId: undefined,
    },
  ]);
});

test("sends WhatsApp Yes and No confirmation buttons", async () => {
  let sentBody;
  await sendWhatsAppThankYou(
    { id: "message-id", recipient: "919999999999", type: "text" },
    {
      env: {
        WHATSAPP_ACCESS_TOKEN: "test-token",
        WHATSAPP_PHONE_NUMBER_ID: "phone-id",
      },
      fetchImpl: async (_url, options) => {
        sentBody = JSON.parse(options.body);
        return { ok: true };
      },
    },
  );

  assert.equal(sentBody.type, "interactive");
  assert.deepEqual(
    sentBody.interactive.action.buttons.map((button) => button.reply.title),
    ["Yes", "No"],
  );
});

test("does not send duplicate replies for a repeated webhook message", async () => {
  let sendCount = 0;
  const sendReplyOnce = createIdempotentReplySender(async () => {
    sendCount += 1;
  });
  const message = { id: "message-id", recipient: "919999999999" };

  await Promise.all([
    sendReplyOnce(message),
    sendReplyOnce(message),
    sendReplyOnce(message),
  ]);
  await sendReplyOnce(message);

  assert.equal(sendCount, 1);
});

test("verifies the webhook handshake and replies once to a signed message", async (t) => {
  const sentReplies = [];
  const appSecret = "test-app-secret";
  const server = createWhatsAppServer({
    env: {
      WHATSAPP_VERIFY_TOKEN: "test-verify-token",
      WHATSAPP_APP_SECRET: appSecret,
      WHATSAPP_PHONE_NUMBER_ID: "phone-id",
    },
    sendReply: async (message) => sentReplies.push(message),
    logger: { error() {} },
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const homePage = await fetch(baseUrl);
  assert.ok([200, 503].includes(homePage.status));

  const verificationUrl = new URL("/api/whatsapp/webhook", baseUrl);
  verificationUrl.searchParams.set("hub.mode", "subscribe");
  verificationUrl.searchParams.set("hub.verify_token", "test-verify-token");
  verificationUrl.searchParams.set("hub.challenge", "challenge-value");

  const verification = await fetch(verificationUrl);
  assert.equal(verification.status, 200);
  assert.equal(await verification.text(), "challenge-value");

  const payload = JSON.stringify({
    object: "whatsapp_business_account",
    entry: [
      {
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: "phone-id" },
              messages: [
                { id: "message-id", from: "919999999999", type: "text" },
              ],
            },
          },
        ],
      },
    ],
  });
  const signature = `sha256=${createHmac("sha256", appSecret)
    .update(payload)
    .digest("hex")}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const webhookResponse = await fetch(`${baseUrl}/api/whatsapp/webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Hub-Signature-256": signature,
      },
      body: payload,
    });

    assert.equal(webhookResponse.status, 200);
  }

  assert.equal(sentReplies.length, 1);
  assert.equal(sentReplies[0].recipient, "919999999999");
});
