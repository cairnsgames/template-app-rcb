import PayGateButton from "./paygatebutton";
import { apiFetch } from "../../functions/apifetch";
import useTenant from "../tenant/context/usetenant";
import useUser from "../auth/context/useuser";
import { PayGateInitiateResponse, PayGateProps } from "./breezo.types";

const PayGate = ({ onGetOrder, onPaid }: PayGateProps) => {
  if (!onGetOrder) {
    throw new Error("onGetOrder is required.");
  }
  if (!onPaid) {
    throw new Error("onPaid is required.");
  }

  const { tenant } = useTenant();
  const { token } = useUser();

  /** PayGate (PayWeb3) takes the browser to its hosted page via a form POST. */
  const submitPayment = (paymentId: string, checksum: string) => {
    const form = document.createElement("form");
    form.action = "https://secure.paygate.co.za/payweb3/process.trans";
    form.method = "POST";

    const fields: Record<string, string> = { PAY_REQUEST_ID: paymentId, CHECKSUM: checksum };
    Object.entries(fields).forEach(([name, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = value;
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
  };

  const createOrder = async () => {
    try {
      const order = await onGetOrder();
      const { payment_id, checksum } = await apiFetch<PayGateInitiateResponse>(
        process.env.REACT_APP_PAYWEB3_API,
        `initiate.php?order_id=${order.id}`,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            App_id: tenant,
            Authorization: `Bearer ${token}`,
          },
        },
      );

      submitPayment(payment_id, checksum);

      return checksum;
    } catch (error) {
      console.error("Error creating PAYGATE order:", error);
      return Promise.reject(error);
    }
  };

  const onApprove = () => {
    onPaid();
  };

  return (
    <div className="packagesPayGate">
      <PayGateButton
        createOrder={createOrder}
        onApprove={onApprove}
        onError={(error) => {
          console.error("PAYGATE Button Error:", error);
        }}
      />
    </div>
  );
};

export default PayGate;
