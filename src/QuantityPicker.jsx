import React from "react";

const MAX_QUANTITY = 20;

function QuantityPicker({ name, quantity, onChange }) {
  return (
    <div className="quantity-picker" role="group" aria-label={`${name} quantity`}>
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity === 0}
        aria-label={`Remove one ${name}`}
      >
        −
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity === MAX_QUANTITY}
        aria-label={`Add one ${name}`}
      >
        +
      </button>
    </div>
  );
}

export default QuantityPicker;
