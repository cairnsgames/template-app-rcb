import { useRef, useEffect, useState } from "react";
import { Map as LeafletMap, LatLngExpression, LeafletMouseEvent } from "leaflet";
import { MapContainer, TileLayer, useMap, Marker } from "react-leaflet";
import useMapContext from "./context/usemapcontext";
import { Button, ButtonGroup, Row, Col } from "react-bootstrap";
import { Map, Pin, Search } from "react-bootstrap-icons";
import Markers from "./markers";
import "leaflet/dist/leaflet.css";
import "./map.scss";
import MapEvents from "./mapevents";
import MapSearch from "./mapSearch";
import Filter from "../../components/icons/filter";
import MapFilterModal from "./mapfilter";

import useGeoLocation from "../../hooks/usegeolocation";
import { NominatimReverseResponse } from "../gps/gps.types";
import { FormattedAddress, LatLngTuple, MapDisplayProps, MapStart } from "./map.types";

/** Hands the Leaflet map instance to the parent once the map exists (replaces `whenReady`, which is typed without the map). */
const MapReady = ({ onReady }: { onReady: (map: LeafletMap) => void }) => {
  const map = useMap();
  useEffect(() => {
    onReady(map);
  }, [map]);
  return null;
};

const MapControls = (props: { isModal?: boolean }) => {
  const [isMapSearchVisible, setIsMapSearchVisible] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const isModal = props.isModal ?? false;
  const map = useMap();

  const { getPosition } = useGeoLocation();

  const goToLocation = (lat: number, lng: number) => {
    map.flyTo([lat, lng], 15);
  };
  const goToCurrentLocation = async () => {
    getPosition((res) => {
      if (res) {
        map.flyTo([res[0], res[1]], 15);
      }
    });
  };
  const gotoNewLocation = (lat: number, lng: number) => {
    map.flyTo([lat, lng], 15);
  };

  return (
    <div
      style={{ position: "relative", zIndex: "1100" }}
      onClick={(e) => e.stopPropagation()}
    >
      <div
        className="mapwrapper"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          left: "80px",
          width: "calc(100vw - 130px)",
          overflow: "hidden",
        }}
      >
        <Row>
          <Col xs={12} md={2}>
            <ButtonGroup className="m-3">
              <Button onClick={() => goToCurrentLocation()}>
                <Pin />
              </Button>
              <Button
                onClick={() =>
                  goToLocation(-25.81625913702715, 27.462750728129443)
                }
              >
                <Map />
              </Button>
              <Button
                onClick={() => setIsMapSearchVisible(!isMapSearchVisible)}
              >
                <Search />
              </Button>
              <Button onClick={() => setShowFilter(!showFilter)}>
                <Filter />
              </Button>
            </ButtonGroup>
          </Col>
        </Row>
      </div>

      {!isModal && (
        <>
          {isMapSearchVisible && (
            <MapSearch
              onClose={() => {
                setIsMapSearchVisible(false);
              }}
              gotoLocation={gotoNewLocation}
            />
          )}
          {showFilter && (
            <MapFilterModal
              onHide={() => setShowFilter(false)}
              show={showFilter}
            />
          )}
        </>
      )}
      {isModal && isMapSearchVisible && (
        <MapSearch gotoLocation={gotoNewLocation} />
      )}
    </div>
  );
};

const AddressPanel = ({ address, isLoading }: { address: string; isLoading: boolean }) => (
  <div
    style={{
      position: "absolute",
      bottom: "0",
      left: "0",
      right: "0",
      backgroundColor: "rgba(255, 255, 255, 0.8)",
      padding: "10px",
      textAlign: "center",
      zIndex: "1100",
    }}
  >
    <span>{isLoading ? "Loading..." : address || "No location selected"}</span>
  </div>
);

const MapDisplay = (props: MapDisplayProps) => {
  const { mustSelect = true, defaultStart } = props;
  const { center, zoom, searchMapArea, markers } = useMapContext();

  // normalize defaultStart into [lat, lng] or null
  const normalizeStart = (start: MapStart | null | undefined): LatLngTuple | null => {
    if (!start) return null;
    if (Array.isArray(start) && start.length >= 2) {
      return [Number(start[0]), Number(start[1])];
    }
    if (!Array.isArray(start) && typeof start === "object") {
      const lat = start.lat ?? start.latitude;
      const lng = start.lng ?? start.lon ?? start.longitude;
      if (lat !== undefined && lng !== undefined) {
        return [Number(lat), Number(lng)];
      }
    }
    return null;
  };

  const normalizedDefault = normalizeStart(defaultStart);

  const [initialCenter, setInitialCenter] = useState<LatLngExpression>(
    normalizedDefault ?? center
  ); // State for initial center
  const [selectedAddress, setSelectedAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false); // State for loading spinner
  const mapRef = useRef<LeafletMap | null>(null);

  useEffect(() => {
    // If a default start is provided, prioritize it and update view
    if (normalizedDefault) {
      setInitialCenter(normalizedDefault);
      if (mapRef.current) {
        mapRef.current.setView(normalizedDefault, zoom);
      }
      return;
    }

    // Only try geolocation if default start is not provided
    if (props.startAtMyLocation !== false && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newCenter: LatLngTuple = [
            position.coords.latitude,
            position.coords.longitude,
          ];
          setInitialCenter(newCenter);
          if (mapRef.current) {
            mapRef.current.setView(newCenter, zoom); // Ensure the map updates to the new center
          }
        },
        () => {
          console.warn("Unable to retrieve location. Using default center.");
        }
      );
    }
    // Re-run if startAtMyLocation, defaultStart or zoom changes
  }, [props.startAtMyLocation, defaultStart, zoom]);

  const handleMapLoad = (map: LeafletMap) => {
    mapRef.current = map;
    const bounds = map.getBounds(); // Get the initial bounds
    searchMapArea(bounds.getSouth(), bounds.getWest(), bounds.getNorth(), bounds.getEast());
  };

  // When the shared context `center` changes (for example via LocationSearch),
  // update the map view so the map follows the new center.
  useEffect(() => {
    if (!mapRef.current) return;
    if (!center || !Array.isArray(center) || center.length < 2) return;
    const lat = Number(center[0]);
    const lng = Number(center[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      try {
        mapRef.current.flyTo([lat, lng], zoom);
      } catch (err) {
        console.warn("Unable to fly to new center:", err);
      }
    }
  }, [center, zoom]);

  const mapClick = async (e: LeafletMouseEvent) => {
    // Ignore clicks that originate from our map controls/overlays so
    // child components don't trigger the underlying Leaflet map click.
    // Leaflet MouseEvent exposes the original browser event as `originalEvent`.
    const origEvent = e?.originalEvent || null;
    const target = origEvent?.target as HTMLElement | null | undefined;
    const isInsideControl =
      target &&
      typeof target.closest === "function" &&
      (target.closest(".mapwrapper") ||
        target.closest("[data-ignore-map-click]") ||
        target.closest(".map-control"));

    if (isInsideControl) {
      return;
    }

    if (props.onClick) {
      props.onClick(e);
    }

    const { lat, lng } = e.latlng;
    // console.log("Clicked location:", lat, lng); // Debugging log

    setIsLoading(true); // Show spinner while loading
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      const data = (await response.json()) as NominatimReverseResponse;

      const formattedAddress: FormattedAddress = {
        street: data.address?.road || "Unknown Street",
        lat: lat,
        lng: lng,
        city:
          data.address?.city ||
          data.address?.town ||
          data.address?.village ||
          "Unknown City",
        country: data.address?.country || "Unknown Country",
        fullAddress: data.display_name || "Address not found",
      };

      setSelectedAddress(formattedAddress.fullAddress);

      // Pass the formatted address to the modal or callback
      if (props.onAddressSelected) {
        props.onAddressSelected(formattedAddress);
      }
    } catch (error) {
      console.error("Error fetching address:", error);
      setSelectedAddress("Error fetching address");
    } finally {
      setIsLoading(false); // Hide spinner after loading
    }
  };

  return (
    <div>
      <MapContainer
        center={initialCenter} // Use initialCenter state
        zoom={zoom}
        scrollWheelZoom={true}
        style={{
          position: "absolute",
          top: props.offsetTop ?? "106px",
          bottom: "0",
          left: "0",
          right: "0",
          zIndex: "0",
        }}
      >
        <MapReady onReady={handleMapLoad} />
        <MapControls isModal={props.isModal} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEvents
          onMapChange={props.onMapChange}
          onMapClick={(e) => {
            mapClick(e);
          }}
        />
        {normalizedDefault && <Marker position={normalizedDefault} />}
        <Markers markers={props.markers ?? markers} />
      </MapContainer>
      {mustSelect && (
        <AddressPanel address={selectedAddress} isLoading={isLoading} />
      )}
    </div>
  );
};

export default MapDisplay;
