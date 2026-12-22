import React, { useState } from "react";
import QuantityPicker from "./QuantityPicker.jsx";
import "./OrderForm.css";

const PAYMENT_OPTIONS = ["COD", "UPI"];

const buildOrderMessage = ({
  brandName,
  lines,
  subtotal,
  deliveryCharge,
  discount,
  total,
  address,
  payment,
  note,
}) =>
  [
    `🥟🍝 *New Order - ${brandName}*`,
    ``,
    `*ORDER DETAILS*`,
    ...lines.map(
      (item) =>
        `• ${item.quantity} × ${item.name} — *₹${item.price * item.quantity}*`,
    ),
    ``,
    `*BILL SUMMARY*`,
    `Subtotal: ₹${subtotal}`,
    `Delivery charge: ₹${deliveryCharge}`,
    ...(discount > 0 ? [`Discount: -₹${discount} 🎉`] : []),
    `━━━━━━━━━━━━━━`,
    `*Total: ₹${total}*`,
    ``,
    `*DELIVERY DETAILS*`,
    `📍 Address: ${address}`,
    `💳 Payment: ${payment === "COD" ? "Cash on delivery" : "UPI"}`,
    ...(note ? [`📝 Note: ${note}`] : []),
    ``,
    `Please confirm my order. Thank you! 🎉`,
  ].join("\n");

function OrderForm({
  brandName,
  items,
  quantities,
  onQuantityChange,
  createOrderLink,
}) {
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("COD");
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const lines = items
    .map((item) => ({ ...item, quantity: quantities[item.name] || 0 }))
    .filter((item) => item.quantity > 0);
  const subtotal = lines.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const discount = subtotal > 500 ? 10 : 0;
  const deliveryCharge = subtotal > 0 ? 30 : 0;
  const total = subtotal - discount + deliveryCharge;

  const itemsError = submitted && lines.length === 0;
  const addressError = submitted && !address.trim();

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);

    if (lines.length === 0) {
      document
        .getElementById("order-items")
        .scrollIntoView({ block: "center" });
      return;
    }
    if (!address.trim()) {
      const addressField = document.getElementById("order-address");
      addressField.focus({ preventScroll: true });
      addressField.scrollIntoView({ block: "center" });
      return;
    }

    const link = createOrderLink(
      buildOrderMessage({
        brandName,
        lines,
        subtotal,
        deliveryCharge,
        discount,
        total,
        address: address.trim(),
        payment,
        note: note.trim(),
      }),
    );

    // Some in-app browsers block new tabs, so open in the same tab there.
    const whatsappTab = window.open(link, "_blank");
    if (whatsappTab) {
      whatsappTab.opener = null;
    } else {
      window.location.href = link;
    }
  };

  return (
    <section className="order-section" id="order">
      <div className="page-container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">PLACE YOUR ORDER</span>
            <h2>
              What are you <em>craving?</em>
            </h2>
            <p>
              Delivery in Madipakkam in about 30 minutes. Open Saturday and
              Sunday.
            </p>
          </div>
        </div>

        <form className="order-form" onSubmit={handleSubmit} noValidate>
          <div className="order-panel" id="order-items">
            <h3>Your items</h3>
            <ul className="order-items">
              {items.map((item) => (
                <li key={item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      ₹{item.price} · {item.portion}
                    </span>
                  </div>
                  <QuantityPicker
                    name={item.name}
                    quantity={quantities[item.name] || 0}
                    onChange={(quantity) =>
                      onQuantityChange(item.name, quantity)
                    }
                  />
                </li>
              ))}
            </ul>
            {itemsError && (
              <p className="order-error" role="alert">
                Please add at least one item.
              </p>
            )}
          </div>

          <div className="order-panel">
            <h3>Delivery details</h3>

            <label className="order-label" htmlFor="order-address">
              Address
            </label>
            <textarea
              id="order-address"
              className="order-input"
              rows="3"
              autoComplete="street-address"
              placeholder="Door number, street, landmark"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              aria-invalid={addressError}
              aria-describedby={
                addressError ? "order-address-error" : undefined
              }
            />
            {addressError && (
              <p className="order-error" id="order-address-error" role="alert">
                Please enter your delivery address.
              </p>
            )}

            <fieldset className="order-payment">
              <legend className="order-label">Payment</legend>
              {PAYMENT_OPTIONS.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="payment"
                    value={option}
                    checked={payment === option}
                    onChange={() => setPayment(option)}
                  />
                  {option === "COD" ? "Cash on delivery" : "UPI"}
                </label>
              ))}
            </fieldset>

            <label className="order-label" htmlFor="order-note">
              Allergies or notes (optional)
            </label>
            <input
              id="order-note"
              className="order-input"
              type="text"
              placeholder="Less spicy, no nuts"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />

            {subtotal > 0 && (
              <div className="order-breakdown">
                <div>
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <div>
                  <span>Delivery charge</span>
                  <span>₹{deliveryCharge}</span>
                </div>
                {discount > 0 && (
                  <div className="order-discount">
                    <span>Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
              </div>
            )}

            <div className="order-total" aria-live="polite">
              <span>Total</span>
              <strong>₹{total}</strong>
            </div>

            <button type="submit" className="btn btn-terracotta order-submit">
              Send order on WhatsApp <span aria-hidden="true">↗</span>
            </button>
            <p className="order-hint">
              WhatsApp opens with your order typed in. Press send there to place
              it.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}

export default OrderForm;
