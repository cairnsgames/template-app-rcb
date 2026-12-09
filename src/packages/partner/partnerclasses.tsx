import { useMemo, useState } from 'react';
import EventItem from "../kloko/eventitem";

import TilesLayout from "../layout/Tiles";
import Tile from "../layout/Tile";
import { filterPartnerEvents } from "./partnerutils";
import { PartnerClassesProps } from "./partner.types";

const PartnerClasses = ({ items = [], open = false, toggle = () => {}, onEventClick = null }: PartnerClassesProps) => {
  const hasItems = Array.isArray(items) && items.length > 0;
  const isOpen = hasItems ? open : true; // expand when empty

  const [search, setSearch] = useState('');
  const [showOld, setShowOld] = useState(false);

  const handleEventClick = (eventId: number) => {
    window.location.hash = `#events/${eventId}`;
    if (typeof onEventClick === 'function') {
      onEventClick(eventId);
    }
  };

  const filteredItems = useMemo(() => filterPartnerEvents(items, search, showOld), [items, search, showOld]);

  return (
    <div className={`pd-section pd-classes ${isOpen ? 'open' : 'closed'}`}>
      <div className="pd-section__header">
        <h3>Classes</h3>
        {hasItems ? (
          <button
            className="pd-toggle"
            onClick={() => toggle('classes')}
            aria-expanded={isOpen}
          >
            {isOpen ? 'Hide' : 'Click to see'}
          </button>
        ) : null}
      </div>

      <div className="pd-section__body">
        {hasItems && isOpen ? (
          <div className="pd-section__controls d-flex align-items-center gap-2 mb-2">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search title or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <label style={{display:'flex',alignItems:'center',gap:6}}>
              <input type="checkbox" checked={showOld} onChange={(e) => setShowOld(e.target.checked)} />
              <span style={{marginLeft:6}}>Show old</span>
            </label>
          </div>
        ) : null}

        {hasItems ? (
          (filteredItems && filteredItems.length > 0) ? (
            <TilesLayout>
              {filteredItems.map(item => (
                <Tile key={item?.id || item?.name}>
                  <EventItem item={item} onClick={handleEventClick} />
                </Tile>
              ))}
            </TilesLayout>
          ) : (
            <div className="pagePartnerDetail__placeholder">No classes match your search.</div>
          )
        ) : (
          <div className="pagePartnerDetail__placeholder">No classes available yet.</div>
        )}
      </div>
    </div>
  );
};

export default PartnerClasses;
