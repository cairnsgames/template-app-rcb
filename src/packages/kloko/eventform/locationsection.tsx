import { Form } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import LocationSelect from "../LocationSelect";
import useUser from "../../auth/context/useuser";
import { KlokoLocationValue, KlokoUserLocation } from "../kloko.types";

type LocationSectionProps = {
  location?: KlokoLocationValue | null;
  setLocation: (location: KlokoUserLocation | undefined) => void;
};

const LocationSection = ({ location, setLocation }: LocationSectionProps) => {
  const { t } = useTranslation();
  const { defaultLocation } = useUser();

  return (
    <div className="border p-2 my-3">
      <h3>{t("locationSection.title")}</h3>
      <Form.Group controlId="location">
        <LocationSelect value={location ?? defaultLocation} onChange={setLocation} />
        <Form.Text className="text-muted">{t("locationSection.locationHint")}</Form.Text>
      </Form.Group>
    </div>
  );
};

export default LocationSection;
