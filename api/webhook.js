import crypto from "node:crypto";

// const REPLY = `Hi! Welcome to Yummy's Hub 🥟🍝

// Thanks for your message. We'll reply to you soon.

// See our menu: https://yummyshub.vercel.app`;

const REPLY = `Hi! Welcome to Yummy's Hub 🥟🍝

*MOMO (6 pcs)*
Veg Momo: ₹80
Veg Corn Cheese: ₹110
Veg Paneer Momo: ₹110

*PASTA (1 bowl)*
Penne Pasta (Red Sauce): ₹130
Penne Pasta (White Sauce): ₹130
Macaroni Pasta (Red Sauce): ₹120
Macaroni Pasta (White Sauce): ₹120

*MOJITO (300 ml)*
Peach Mojito: ₹59
Green Apple Mojito: ₹59
Blue Curacao Mojito: ₹59

🗓 Open: Saturday & Sunday
🛵 Delivery: Madipakkam, about 30 minutes
💵 Payment: COD & UPI

To order: https://wa.me/919047343441`;

async function sendText(to, body) {
  const version = process.env.WHATSAPP_GRAPH_API_VERSION || "v25.0";
  const url = `https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "text",
      text: { body },
    }),
  });
  if (res.ok) console.log("Reply sent");
  else console.error("Reply failed:", res.status, await res.text());
}

async function sendOrderConfirmationButtons(to) {
  const version = process.env.WHATSAPP_GRAPH_API_VERSION || "v25.0";
  const url = `https://graph.facebook.com/${version}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: "Please confirm this Yummy's Hub order." },
        action: {
          buttons: [
            { type: "reply", reply: { id: "order_yes", title: "Yes" } },
            { type: "reply", reply: { id: "order_no", title: "No" } },
          ],
        },
      },
    }),
  });
  if (res.ok) console.log("Confirmation buttons sent");
  else console.error("Confirmation buttons failed:", res.status, await res.text());
}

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
  if (msg) {
    console.log("New message:", msg.type, msg.text?.body);
    if (msg.type === "interactive") {
      const replyId = msg.interactive?.button_reply?.id;
      const response =
        replyId === "order_yes"
          ? "Thank you! Your order is confirmed. We will prepare it with love."
          : replyId === "order_no"
            ? "Your order was not confirmed. Send us a WhatsApp message whenever you want to order again."
            : "Please choose Yes or No.";
      try {
        await sendText(msg.from, response);
      } catch (err) {
        console.error("Reply failed:", err.message);
      }
    } else if (msg.type === "text") {
      try {
        await sendOrderConfirmationButtons(msg.from);
      } catch (err) {
        console.error("Reply failed:", err.message);
      }
    }
  }
  return new Response("OK", { status: 200 });
}
