import { InView } from "react-intersection-observer";
import { useUser } from "../auth/context/useuser";

import "./tracker.scss";
import { useTracker } from "./usetracker";
import { TrackerProps } from "./tracker.types";

const Tracker = ({ itemtype, id, itemid, children }: TrackerProps) => {
  const { user } = useUser();

  const { trackItem } = useTracker();

  const seen = () => {
    trackItem(itemtype, id ?? itemid);
  }

  return (
    <InView
      className="tracker"
      style={{position:"relative"}}
      key={id ?? itemid}
      onChange={(inView) => {
        if (inView && user?.id) {
          seen();
        }
      }}
    >
      {children}
    </InView>
  );
};

export default Tracker;
