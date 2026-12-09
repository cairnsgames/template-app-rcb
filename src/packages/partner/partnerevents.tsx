import { useMemo, useState } from 'react';
import EventItem from "../kloko/eventitem";

import TilesLayout from "../layout/Tiles";
import Tile from "../layout/Tile";
import { filterPartnerEvents } from "./partnerutils";
import { PartnerEventsProps } from "./partner.types";

const PartnerEvents = ({ items = [], open = false, toggle = () => {}, onEventClick = null }: PartnerEventsProps) => {
  const hasItems = Array.isArray(items) && items.length > 0;
  const isOpen = hasItems ? open : true; // expand when empty

  const [search, setSearch] = useState('');
  const [showOld, setShowOld] = useState(false);

  const filteredItems = useMemo(() => filterPartnerEvents(items, search, showOld), [items, search, showOld]);

  const handleEventClick = (eventId: number) => {
    window.location.hash = `#events/${eventId}`;
    if (typeof onEventClick === 'function') {
      onEventClick(eventId);
    }
  };

  return (
    <div className={`pd-section pd-events ${isOpen ? 'open' : 'closed'}`}>
      <div className="pd-section__header">
        <h3>Events</h3>
        {hasItems ? (
          <button
            className="pd-toggle"
            onClick={() => toggle('events')}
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
            <div className="pagePartnerDetail__placeholder">No events match your search.</div>
          )
        ) : (
          <div className="pagePartnerDetail__placeholder">No events listed.</div>
        )}
      </div>
    </div>
  );
};

export default PartnerEvents;
