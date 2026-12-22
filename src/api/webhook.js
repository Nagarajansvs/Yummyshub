import crypto from "node:crypto";

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (
    token &&
    q.get("hub.mode") === "subscribe" &&
    q.get("hub.verify_token") === token
  ) {
    return new Response(q.get("hub.challenge"), { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return new Response("Missing app secret", { status: 500 });

  const raw = await request.text();
  const expected = Buffer.from(
    "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex"),
  );
  const got = Buffer.from(request.headers.get("x-hub-signature-256") || "");
  if (
    got.length !== expected.length ||
    !crypto.timingSafeEqual(got, expected)
  ) {
    return new Response("Bad signature", { status: 401 });
  }

  const value = JSON.parse(raw).entry?.[0]?.changes?.[0]?.value;
  const msg = value?.messages?.[0];
  if (msg) console.log("New message:", msg.type, msg.text?.body);
  return new Response("OK", { status: 200 });
}
