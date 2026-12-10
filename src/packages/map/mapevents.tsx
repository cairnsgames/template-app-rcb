import { useMapEvents } from "react-leaflet";
import { useRef } from "react";
import useMapContext from "./context/usemapcontext";
import { MapEventsProps } from "./map.types";

const MapEvents = (props: MapEventsProps) => {
  const { onMapChange, onMapClick } = props;
  const { searchMapArea } = useMapContext();

  const map = useMapEvents({
    
    click(e) {
      if (onMapClick) onMapClick(e);
    },
    moveend: () => {
      let bnds = map.getBounds();

      if (onMapChange) {
        onMapChange(
          bnds.getSouth(),
          bnds.getWest(),
          bnds.getNorth(),
          bnds.getEast()
        );
      }
      if (
        prevBounds.current.getSouth() !== bnds.getSouth() ||
        prevBounds.current.getWest() !== bnds.getWest() ||
        prevBounds.current.getNorth() !== bnds.getNorth() ||
        prevBounds.current.getEast() !== bnds.getEast()
      ) {
        searchMapArea(bnds.getSouth(), bnds.getWest(), bnds.getNorth(), bnds.getEast());
        prevBounds.current = bnds; // Update the previous bounds
      }
    },
  });

  const prevBounds = useRef(map.getBounds());

  return null;
};

export default MapEvents;
