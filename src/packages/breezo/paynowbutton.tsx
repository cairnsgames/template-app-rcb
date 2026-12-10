import { PayPalButtons } from "@paypal/react-paypal-js";
import { PayNowButtonProps, PayPalCreateResponse } from "./breezo.types";

const PayNowButton = ({ onGetOrder, onPaid }: PayNowButtonProps) => {
  if (!onGetOrder) {
    throw new Error("onGetOrder is required.");
  }
  if (!onPaid) {
    throw new Error("onPaid is required.");
  }

  const createOrder = async () => {
    try {
      // Ask the PHP backend to create the PayPal order for our order.
      const order = await onGetOrder();
      const response = await fetch("https://cairnsgames.co.za/php/paypal/create.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          order_id: String(order.id),
          total_price: String(order.total_price),
        }),
      });

      if (!response.ok) {
        throw new Error("Network response was not ok.");
      }

      const { eccode, error }: PayPalCreateResponse = await response.json();

      if (error || !eccode) {
        throw new Error(error ?? "PayPal did not return an order code.");
      }

      return eccode;
    } catch (error) {
      console.error("Error creating PayPal order:", error);
      return Promise.reject(error);
    }
  };

  const onApprove = async () => {
    try {
      onPaid();
    } catch (error) {
      console.error("Error handling PayPal approval:", error);
    }
  };

  return (
    <div>
      <PayPalButtons
        createOrder={createOrder}
        onApprove={onApprove}
        onError={(error) => {
          console.error("PayPal Button Error:", error);
        }}
      />
    </div>
  );
};

export default PayNowButton;
