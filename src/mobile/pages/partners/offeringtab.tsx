import { ChangeEvent } from "react";
import { Spinner, Form, Row, Col } from "react-bootstrap";
import { useOfferings } from "./offeringscontext";
import { OfferingItem as OfferingItemType, PartnerRoleOption } from "./partners.types";

type OfferingItemProps = {
  item: OfferingItemType;
  active: boolean;
  onChange?: (item: OfferingItemType, checked: boolean) => void;
};

const OfferingItem = ({ item, active, onChange }: OfferingItemProps) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (onChange) {
      onChange(item, e.target.checked);
    }
  };

  return (
    <Form.Check
      type="checkbox"
      label={item.name}
      onChange={handleChange}
      id={`offering-item-${item.id}`}
      checked={!!active}
    />
  );
};

const OfferingTab = ({ role }: { role: PartnerRoleOption }) => {
  const { offeringsForRole, activeOffering, toggleOffering } = useOfferings();
  const offerings = offeringsForRole(role.id);

  console.log(`Offerings for ${role.name}:`, offerings);

  if (!offerings || offerings.length === 0) {
    return <Spinner animation="border" />;
  }

  const offeringToggle = (itemId: number) => {
    toggleOffering(itemId);
  };

  // Only 1 collection so only show internals
  if (offerings.length === 1) {
    return (
      <div>
        {offerings[0].items.map((item) => (
          <OfferingItem key={item.id} item={item} active={activeOffering(item.id)} onChange={() => offeringToggle(item.id)} />
        ))}
      </div>
    );
  }

  // Group offerings with ids 3,4,7 together
  const groupedIds = [3, 4, 7];
  const groupedOfferings = offerings.filter((o) => groupedIds.includes(o.group_id));
  const otherOfferings = offerings.filter((o) => !groupedIds.includes(o.group_id));

  return (
    <div>
      <Row>
        {otherOfferings.map((offering) => (
          <Col key={offering.group_id}>
            <div>
              <h3>{offering.group_name}</h3>
              {offering.items.map((item) => (
                <OfferingItem key={item.id} item={item} active={activeOffering(item.id)} onChange={() => offeringToggle(item.id)} />
              ))}
            </div>
          </Col>
        ))}

        {groupedOfferings.length > 0 && (
          <Col>
            {groupedOfferings.map((offering) => (
              <div key={offering.group_id} className="mb-5">
                <h3>{offering.group_name}</h3>
                {offering.items.map((item) => (
                  <OfferingItem key={item.id} item={item} active={activeOffering(item.id)} onChange={() => offeringToggle(item.id)} />
                ))}
              </div>
            ))}
          </Col>
        )}
      </Row>
    </div>
  );
};

export default OfferingTab;
