import { Button } from "react-bootstrap";
import { PayGateButtonProps } from "./breezo.types";

const PayGateButton = ({ createOrder }: PayGateButtonProps) => {
  if (!createOrder) {
    throw new Error("createOrder is required.");
  }
  const click = () => {
    createOrder();
  };
  return (
    <Button style={{ width: "100%", height: "55px" }} onClick={click}>
      Pay with PayGate
    </Button>
  );
};

export default PayGateButton;
