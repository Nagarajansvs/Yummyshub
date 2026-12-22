# Yummy's Hub

## WhatsApp Cloud API auto-reply

The backend sends a thank-you message when it receives a signed incoming WhatsApp message webhook. The access token and App Secret stay on the server and must never be added to frontend code.

### Configure Meta

1. Set up a WhatsApp Business Platform app and add the business phone number.
2. Copy `.env.example` to `.env`.
3. Fill in `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_APP_SECRET` from Meta. Set a private random value for `WHATSAPP_VERIFY_TOKEN`. Choose a Graph API version enabled for your app.
4. Build and start the backend:

   ```sh
   npm install
   npm run build
   npm start
   ```

5. In the Meta app's WhatsApp webhook configuration, use `https://<your-domain>/api/whatsapp/webhook`, enter the same verify token, and subscribe to the `messages` field.

For local development, run `npm run dev:server` in one terminal and `npm run dev` in another. Meta needs a publicly reachable HTTPS callback URL; expose port `3000` with a secure tunnel while testing.

Replies are sent within the customer-service window opened by an incoming user message. The backend verifies Meta's `X-Hub-Signature-256` header and ignores delivery-status events. Message IDs are de-duplicated for the lifetime of the running server process.
