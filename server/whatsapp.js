import { createHmac, timingSafeEqual } from "node:crypto";

export const THANK_YOU_MESSAGE =
  "Please confirm this Yummy's Hub order.";
export const ORDER_CONFIRMED_MESSAGE =
  "Thank you! Your order is confirmed. We will prepare it with love.";
export const ORDER_CANCELLED_MESSAGE =
  "Your order was not confirmed. Send us a WhatsApp message whenever you want to order again.";

export function constantTimeStringEqual(first, second) {
  if (typeof first !== "string" || typeof second !== "string") {
    return false;
  }

  const firstBuffer = Buffer.from(first);
  const secondBuffer = Buffer.from(second);

  return (
    firstBuffer.length === secondBuffer.length &&
    timingSafeEqual(firstBuffer, secondBuffer)
  );
}

export function verifyWebhookSignature(rawBody, signature, appSecret) {
  if (
    !Buffer.isBuffer(rawBody) ||
    typeof appSecret !== "string" ||
    appSecret.length === 0 ||
    typeof signature !== "string" ||
    !/^sha256=[a-f0-9]{64}$/i.test(signature)
  ) {
    return false;
  }

  const expected = createHmac("sha256", appSecret).update(rawBody).digest();
  const provided = Buffer.from(signature.slice("sha256=".length), "hex");

  return (
    expected.length === provided.length && timingSafeEqual(expected, provided)
  );
}

export function extractIncomingMessages(payload) {
  if (payload?.object !== "whatsapp_business_account" || !Array.isArray(payload.entry)) {
    return [];
  }

  const incomingMessages = [];

  for (const entry of payload.entry) {
    for (const change of entry?.changes ?? []) {
      const value = change?.value;

      if (change?.field !== "messages" || !Array.isArray(value?.messages)) {
        continue;
      }

      for (const message of value.messages) {
        const recipient = message?.from ?? message?.from_user_id;

        if (typeof message?.id !== "string" || typeof recipient !== "string") {
          continue;
        }

        incomingMessages.push({
          id: message.id,
          recipient,
          phoneNumberId: value?.metadata?.phone_number_id,
          type: message.type,
          replyId: message.interactive?.button_reply?.id,
        });
      }
    }
  }

  return incomingMessages;
}

export function createIdempotentReplySender(sendReply) {
  const sentMessageIds = new Map();
  const inFlightReplies = new Map();
  const maxRememberedMessages = 5000;

  return async function sendReplyOnce(message) {
    if (sentMessageIds.has(message.id)) {
      return false;
    }

    if (inFlightReplies.has(message.id)) {
      await inFlightReplies.get(message.id);
      return false;
    }

    const reply = Promise.resolve().then(() => sendReply(message));
    inFlightReplies.set(message.id, reply);

    try {
      await reply;
      sentMessageIds.set(message.id, true);

      if (sentMessageIds.size > maxRememberedMessages) {
        sentMessageIds.delete(sentMessageIds.keys().next().value);
      }

      return true;
    } finally {
      inFlightReplies.delete(message.id);
    }
  };
}

export async function sendWhatsAppThankYou(
  message,
  { env = process.env, fetchImpl = fetch } = {},
) {
  const accessToken = env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = env.WHATSAPP_GRAPH_API_VERSION || "v24.0";

  if (!accessToken || !phoneNumberId) {
    throw new Error(
      "WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID must be configured.",
    );
  }

  if (!/^v\d+\.\d+$/.test(apiVersion)) {
    throw new Error("WHATSAPP_GRAPH_API_VERSION must look like v24.0.");
  }

  const isInteractiveReply = message.type === "interactive";
  let payload;

  if (isInteractiveReply) {
    const body =
      message.replyId === "order_yes"
        ? ORDER_CONFIRMED_MESSAGE
        : message.replyId === "order_no"
          ? ORDER_CANCELLED_MESSAGE
          : "Please choose Yes or No.";

    payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: message.recipient,
      type: "text",
      text: { preview_url: false, body },
    };
  } else {
    payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: message.recipient,
      type: "interactive",
      interactive: {
        type: "button",
        body: { text: THANK_YOU_MESSAGE },
        action: {
          buttons: [
            {
              type: "reply",
              reply: { id: "order_yes", title: "Yes" },
            },
            {
              type: "reply",
              reply: { id: "order_no", title: "No" },
            },
          ],
        },
      },
    };
  }

  const response = await fetchImpl(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `WhatsApp Cloud API returned HTTP ${response.status}.`,
    );
  }
}
