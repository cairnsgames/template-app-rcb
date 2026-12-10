import { useState, useEffect } from "react";
import { Button, Form, Alert } from "react-bootstrap";
import useEvents from "./context/useevents";
import useUser from "../auth/context/useuser";
import eventing from "../eventing/eventing";
import useCart from "../breezo/context/usecart";
import { Cart } from "../breezo/breezo.types";
import { useTranslation } from "react-i18next";
import { KlokoBookableEvent } from "./kloko.types";

type BookingSectionProps = {
  event: KlokoBookableEvent;
};

const BookingSection = ({ event }: BookingSectionProps) => {
  const { t } = useTranslation();
  const { user } = useUser();
  const { ticketTypes, ticketOptions } = useEvents();
  const { fetchOrCreateCart, addItemToCart } = useCart();
  const [cart, setCart] = useState<Cart | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedTicketType, setSelectedTicketType] = useState<number | null | undefined>(
    ticketTypes?.length > 0 ? ticketTypes[0].id : null,
  );
  const [selectedOptions, setSelectedOptions] = useState<(number | undefined)[]>([]);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  useEffect(() => {
    if (ticketTypes?.length > 0 && !selectedTicketType) {
      setSelectedTicketType(ticketTypes[0].id);
    }
  }, [ticketTypes]);

  const fetchCart = async () => {
    if (user?.id) {
      setCart(await fetchOrCreateCart());
    }
  };

  useEffect(() => {
    fetchCart();
  }, [user]);

  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => setAlertMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  if (event.paid !== undefined && event.paid >= 1) {
    return <strong>You have Paid!</strong>;
  }
  if (event.booked !== undefined && event.booked >= 1) {
    return <strong>You have booked, awaiting payment!</strong>;
  }
  if (event.bookings !== undefined && event.bookings >= event.max_participants) {
    return <strong>Event is full</strong>;
  }

  const handleClose = () => {
    window.location.hash = "#home";
  };

  const handleAddToCart = async () => {
    if (!cart?.id) {
      return;
    }

    setIsButtonDisabled(true);

    try {
      // Add ticket type or event price
      if (ticketTypes?.length > 0) {
        const selectedType = ticketTypes.find((type) => type.id === selectedTicketType);
        if (selectedType) {
          await addItemToCart(cart.id, {
            parent_id: event.id,
            item_type_id: 3,
            item_id: selectedType.id,
            title: event.title,
            item_description: selectedType.name,
            price: selectedType.price.toString(),
            quantity,
          });
        }
      } else {
        await addItemToCart(cart.id, {
          parent_id: event.id,
          item_type_id: 1,
          item_id: event.id,
          title: event.title,
          item_description: event.title,
          price: event.price.toString(),
          quantity,
        });
      }

      // Add selected options
      for (const optionId of selectedOptions) {
        const option = ticketOptions.find((opt) => opt.id === optionId);
        if (option) {
          await addItemToCart(cart.id, {
            parent_id: event.id,
            item_type_id: 4,
            item_id: option.id,
            title: event.title,
            item_description: option.name,
            price: option.price.toString(),
            quantity,
          });
        }
      }

      // Show success message
      setAlertMessage("Your tickets have been added to your cart");

      eventing.publish("breezo", "reload", cart);
    } catch (error) {
      console.error("Error adding items to cart:", error);
    }
  };

  const handleOptionChange = (optionId: number | undefined) => {
    setSelectedOptions((prev) => {
      if (prev.includes(optionId)) {
        return prev.filter((id) => id !== optionId);
      }
      return [...prev, optionId];
    });
  };

  const optionsTotal = selectedOptions.reduce(
    (sum: number, optId) => sum + Number(ticketOptions.find((opt) => opt.id === optId)?.price || 0),
    0,
  );
  const selectedType = ticketTypes?.find((type) => type.id === selectedTicketType);
  const total =
    ticketTypes?.length > 0
      ? `${selectedType?.currency} ${(Number(selectedType?.price || 0) + optionsTotal) * quantity}`
      : `${event.currency} ${(Number(event.price) + optionsTotal) * quantity}`;

  return (
    <Form>
      {ticketTypes?.length > 0 && (
        <Form.Group className="mb-3">
          {ticketTypes.map((type) => (
            <Form.Check
              key={type.id}
              type="radio"
              id={`ticket-type-${type.id}`}
              name="ticketType"
              label={`${type.name} - ${type.currency} ${type.price}`}
              checked={selectedTicketType === type.id}
              onChange={() => setSelectedTicketType(type.id)}
            />
          ))}
        </Form.Group>
      )}

      {ticketOptions?.length > 0 && (
        <Form.Group className="mb-3">
          <Form.Label>Additional Options</Form.Label>
          {ticketOptions.map((option) => (
            <Form.Check
              key={option.id}
              type="checkbox"
              id={`option-${option.id}`}
              label={`${option.name} - ${option.currency} ${option.price}`}
              checked={selectedOptions.includes(option.id)}
              onChange={() => handleOptionChange(option.id)}
            />
          ))}
        </Form.Group>
      )}

      {event.enable_bookings === "Y" && (
        <>
          {alertMessage && (
            <Alert variant="success" className="w-100">
              {alertMessage}
            </Alert>
          )}
          {!user?.id && (
            <Alert variant="warning" className="mb-0">
              Please log in to book tickets.
              <Button href={`?link=events/${event.id}#login`} className="ms-3">
                {t("Login")}
              </Button>
            </Alert>
          )}
          <div className="klokoBookings d-flex align-items-center justify-content-end gap-3">
            <Form.Group className="mb-3">
              <Form.Label>Quantity</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
              />
            </Form.Group>
            <div>Total: {total}</div>
            <Button variant="primary" onClick={handleAddToCart} disabled={!user?.id}>
              Add to Cart
            </Button>
            {isButtonDisabled && (
              <Button variant="secondary" onClick={handleClose}>
                Close
              </Button>
            )}
          </div>
        </>
      )}
    </Form>
  );
};

export default BookingSection;
