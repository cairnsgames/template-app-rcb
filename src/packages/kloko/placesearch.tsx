import { useState, useEffect } from "react";
import { Form, OverlayTrigger, Tooltip } from "react-bootstrap";
import { useDebounce } from "../../hooks/usedebounce";
import { NominatimSearchResult } from "../gps/gps.types";

type PlaceSearchProps = {
  onFound: (place: NominatimSearchResult) => void;
};

export const PlaceSearch = ({ onFound }: PlaceSearchProps) => {
  const [places, setPlaces] = useState<NominatimSearchResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showTooltip, setShowTooltip] = useState(false);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const getSuburbs = (name: string) => {
    fetch(
      `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=50&featureType=settlement&city=${encodeURIComponent(name)}`,
    )
      .then((response) => response.json() as Promise<NominatimSearchResult[]>)
      .then((data) => {
        setPlaces(data);
        setShowTooltip(true);
      });
  };

  useEffect(() => {
    if (debouncedSearchTerm) {
      getSuburbs(debouncedSearchTerm);
    } else {
      setPlaces([]);
      setShowTooltip(false);
    }
  }, [debouncedSearchTerm]);

  const handlePlaceClick = (place: NominatimSearchResult) => {
    onFound(place);
    setShowTooltip(false);
  };

  return (
    <>
      <Form.Control
        type="text"
        placeholder="Search"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <OverlayTrigger
        placement="bottom"
        show={showTooltip && places.length > 0}
        overlay={
          <Tooltip id="places-tooltip">
            <div className="places">
              {places.map((place) => (
                <div key={place.place_id} onClick={() => handlePlaceClick(place)} style={{ cursor: "pointer" }}>
                  {place.display_name}
                </div>
              ))}
            </div>
          </Tooltip>
        }
      >
        <div style={{ height: "1px" }}></div>
      </OverlayTrigger>
    </>
  );
};

export default PlaceSearch;
