import { CloseButton } from "react-bootstrap";
import "./mapsearch.scss";
import useMapContext from "./context/usemapcontext";
import LocationSearch from "../../external/LocationSearch";
import { MapSearchProps } from "./map.types";
import { NominatimSearchResult } from "../gps/gps.types";

export const MapSearch = (props: MapSearchProps) => {
  const { gotoLocation } = props;
  
  const { setCenter } = useMapContext();

  const selectSuburb = (place: NominatimSearchResult) => {
    const lat = Number(place.lat);
    const lon = Number(place.lon);
    setCenter([lat, lon]);
    gotoLocation(lat, lon);
  };

  return (
    <div className="mapsearch map-control" onClick={(e) => e.stopPropagation()}>
      <div style={{ width: "100%", display: "block" }}>
        <CloseButton
        className=""
          style={{ float: "right", marginTop: "0.5rem", zIndex: 2100 }}
          aria-label="Close map search"
          onClick={(e) => {
            e.stopPropagation();
            if (typeof props.onClose === "function") props.onClose();
          }}
        />
        <div
          style={{ display: "flex", alignItems: "center", padding: "0.5rem" }}
        >
          <LocationSearch onSelected={selectSuburb} />
        </div>
      </div>
    </div>
  );
};

export default MapSearch;
