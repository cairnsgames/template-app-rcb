import { LeafletMouseEvent } from "leaflet";
import useMapContext from "../../packages/map/context/usemapcontext";
import MapDisplay from "../../packages/map/mapdisplay";
import { useGPS } from "../../packages/gps/usegps";

const Map = () => {
  const { addMarker } = useMapContext();
  const { getLocationDetails } = useGPS();
  const mapChanged = () => {};
  const mapClick = async (event: LeafletMouseEvent) => {
    const { lat, lng } = event.latlng;
    const details = await getLocationDetails(lat, lng);
    addMarker(lat, lng, details?.suburb ?? details?.city ?? "");
  };
  return (
    <MapDisplay mustSelect={false} onMapChange={mapChanged} onMapClick={mapClick} />
  );
};

export default Map;
