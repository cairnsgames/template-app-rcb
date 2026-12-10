import { useState, useEffect, ChangeEvent } from "react";
import { Button, InputGroup, Form } from "react-bootstrap";
import { FormSelectProps } from "react-bootstrap/FormSelect";
import { Plus } from "react-bootstrap-icons";
import { useLocations } from "./context/uselocations";
import LocationSelectModal from "./LocationSelectModal";
import { KlokoLocationInput, KlokoLocationValue, KlokoUserLocation } from "./kloko.types";

type LocationSelectProps = {
  /** A location, or just its name. */
  value?: KlokoLocationValue | string | null;
  onChange?: (location: KlokoUserLocation | undefined) => void;
} & Omit<FormSelectProps, "value" | "onChange">;

const emptyDetails: KlokoLocationInput = {
  name: "",
  address_line1: "",
  address_line2: "",
  town: "",
  lat: "",
  lng: "",
};

const COORDINATE_TOLERANCE = 0.00001;

const LocationSelect = ({ onChange, value, ...props }: LocationSelectProps) => {
  const { userLocations, createUserLocation } = useLocations();
  const [selectedLocation, setSelectedLocation] = useState<KlokoUserLocation | undefined>();
  const [showModal, setShowModal] = useState(false);
  const [details, setDetails] = useState<KlokoLocationInput>(emptyDetails);

  const handleAddLocation = async () => {
    await createUserLocation(details);
    setShowModal(false);
    setDetails(emptyDetails);
  };

  // Preselect the saved location matching `value`: a case-insensitive name match first, then lat/lng.
  useEffect(() => {
    const target: KlokoLocationValue | null | undefined = typeof value === "string" ? { name: value } : value;
    const targetName = target?.name ? String(target.name).trim().toLowerCase() : null;

    // If already selected and names match (case-insensitive), do nothing
    if (selectedLocation?.name && targetName && String(selectedLocation.name).trim().toLowerCase() === targetName) {
      return;
    }

    if (!Array.isArray(userLocations) || userLocations.length === 0) {
      return;
    }

    let match: KlokoUserLocation | undefined;
    if (targetName) {
      match = userLocations.find((loc) => loc.name && String(loc.name).trim().toLowerCase() === targetName);
    }

    // Fallback: try matching by lat/lng if no name match
    if (!match && target?.lat != null && target?.lng != null) {
      const targetLat = Number(target.lat);
      const targetLng = Number(target.lng);
      match = userLocations.find((loc) => {
        const lat = parseFloat(String(loc.lat));
        const lng = parseFloat(String(loc.lng));
        if (Number.isNaN(lat) || Number.isNaN(lng)) return false;
        return Math.abs(lat - targetLat) < COORDINATE_TOLERANCE && Math.abs(lng - targetLng) < COORDINATE_TOLERANCE;
      });
    }

    if (match) {
      setSelectedLocation(match);
      onChange?.(match);
    }
  }, [value, userLocations]);

  const handleSelectChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const loc = userLocations.find((location) => location.id === Number(e.target.value));
    setSelectedLocation(loc);
    onChange?.(loc);
  };

  return (
    <div>
      <InputGroup className="mb-3">
        <Form.Select {...props} value={selectedLocation?.id ?? 0} onChange={handleSelectChange}>
          <option value="0">Select a location</option>
          {Array.isArray(userLocations) &&
            userLocations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
        </Form.Select>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <Plus /> Add
        </Button>
      </InputGroup>
      <LocationSelectModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSave={handleAddLocation}
        details={details}
        setDetails={setDetails}
      />
    </div>
  );
};

export default LocationSelect;
