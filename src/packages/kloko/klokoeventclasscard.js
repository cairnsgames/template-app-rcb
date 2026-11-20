import React, { useEffect, useState } from "react";
import { Button, Card, ListGroup } from "react-bootstrap";
import useCart from "../breezo/context/usecart";
import useUser from "../auth/context/useuser";
import useTenant from "../tenant/context/usetenant";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import "./klokoeventclasscard.css";

const EventClassCard = ({ cls, variant }) => {
  const { addItemToCart, fetchOrCreateCart, cartItems } = useCart();
  const { user, token } = useUser();
  const { tenant } = useTenant();
  const [ticketTypes, setTicketTypes] = useState([]);
  const [adding, setAdding] = useState(false);

  // Ticket types are fetched per child event here (not via the shared provider
  // state, which only holds the active event's ticket types).
  useEffect(() => {
    if (!cls?.id || !tenant || !token) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch(
          combineUrlAndPath(
            process.env.REACT_APP_KLOKO_API,
            `api.php/event/${cls.id}/tickets`,
          ),
          { headers: { APP_ID: tenant, token: token } },
        );
        const data = await response.json();
        if (!cancelled) setTicketTypes(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching class ticket types:", error);
        if (!cancelled) setTicketTypes([]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [cls?.id, tenant, token]);

  const hasTicketTypes = ticketTypes.length > 0;

  // Once any ticket type of this child event is in the cart, disable them all.
  const ticketInCart =
    hasTicketTypes &&
    (cartItems ?? []).some(
      (item) =>
        Number(item.item_type_id) === 3 &&
        String(item.parent_id) === String(cls.id),
    );

  const handleAddToCart = async () => {
    await addItemToCart(null, {
      parent_id: cls.id,
      item_type_id: 1,
      item_id: cls.id,
      title: cls.title,
      item_description: cls.description,
      price: cls.price.toString(),
      quantity: 1,
    });
  };

  const handleAddTicket = async (type) => {
    setAdding(true);
    try {
      const cart = await fetchOrCreateCart();
      if (!cart?.id) return;
      await addItemToCart(cart.id, {
        parent_id: cls.id,
        item_type_id: 3,
        item_id: type.id,
        title: cls.title,
        item_description: type.name,
        price: String(type.price),
        quantity: 1,
      });
    } catch (error) {
      console.error("Error adding ticket to cart:", error);
    } finally {
      setAdding(false);
    }
  };

  const canBook = cls.participants < cls.max_participants;
  return (
    <div className="event-class-card">
      <Card className="mt-2">
        <Card.Header>{cls.title}</Card.Header>
        <Card.Body className="d-flex flex-column justify-content-between">
          <div>
            <div>
              {cls.start_time} - {cls.end_time}
            </div>
            {cls.description && <div className="mt-1">{cls.description}</div>}
          </div>

          {hasTicketTypes ? (
            <ListGroup variant="flush" className="mt-3">
              {ticketTypes.map((type) => (
                <ListGroup.Item
                  key={type.id}
                  className="d-flex justify-content-between align-items-center px-0"
                >
                  <div>
                    <div>{type.name}</div>
                    <small className="text-muted">
                      {type.currency ?? ""} {type.price}
                    </small>
                  </div>
                  <Button
                    variant={variant || "primary"}
                    onClick={() => handleAddTicket(type)}
                    disabled={!canBook || !user?.id || ticketInCart || adding}
                  >
                    Add to Cart
                  </Button>
                </ListGroup.Item>
              ))}
            </ListGroup>
          ) : (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div>Price: {cls.price}</div>
              <div>
                <Button
                  variant={variant || "primary"}
                  onClick={handleAddToCart}
                  disabled={!canBook}
                >
                  Add to Cart
                </Button>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {!canBook && (
        <div aria-hidden className="event-class-card-soldout">
          Sold Out
        </div>
      )}
    </div>
  );
};

export default EventClassCard;
