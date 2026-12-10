import { CSSProperties } from "react";
import { Card } from "react-bootstrap";
import "./eventitem.scss";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import { useTranslation } from "react-i18next";
import FavoriteIcon from "./FavoriteIcon";

/** The event fields the card shows; satisfied by events, classes and the search/partner result items. */
type EventItemData = {
  id: number | string;
  title?: string;
  description?: string;
  keywords?: string | string[] | null;
  image?: string | null;
  favorite?: number;
  start_time?: string | null;
};

type EventItemProps = {
  item: EventItemData;
  onClick?: (id: number | string) => void;
};

// Emoji-friendly font fallbacks for the description.
const descriptionTextStyle: CSSProperties = {
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  fontFamily: 'inherit, "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Segoe UI Symbol"',
};

// Safely convert newlines to <br/> for reliable rendering across components.
const escapeHtml = (str: string) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const EventItem = ({ item, onClick }: EventItemProps) => {
  const { t } = useTranslation();

  const hasImage = item.image && item.image.length > 0;

  // Normalize description: convert literal "\\n" sequences to real newlines.
  const keywords = Array.isArray(item.keywords) ? item.keywords.join(", ") : item.keywords;
  const description = (item.description ?? "").replace(/\\\\n/g, "\n");
  const htmlDescription = escapeHtml(description).replace(/\n/g, "<br/>");

  return (
    <Card className="news-item" onClick={() => onClick?.(item.id)}>
      <div style={{ position: "relative" }}>
        {item.image && item.image.length > 0 && (
          <>
            <Card.Img
              variant="top"
              src={combineUrlAndPath(process.env.REACT_APP_FILES, item.image)}
              style={{ height: "100%", width: "100%" }}
            />
            <div style={{ position: "absolute", top: 8, right: 8 }} className="favorite-icon-overlay">
              <FavoriteIcon event_id={item.id} favorite={item.favorite} />
            </div>
          </>
        )}
      </div>
      <Card.Body>
        <Card.Title>{item.title}</Card.Title>
        {!hasImage && (
          <>
            {description ? (
              <Card.Text style={descriptionTextStyle} dangerouslySetInnerHTML={{ __html: htmlDescription }} />
            ) : null}
            {keywords ? <Card.Text className="text-muted small">Keywords: {keywords}</Card.Text> : null}
          </>
        )}
      </Card.Body>
      <Card.Footer>
        <small className="text-muted">
          {t("events.date", {
            date: item.start_time ? new Date(item.start_time).toLocaleDateString() : "",
          })}
        </small>
        <div className="event-item-menu">...</div>
      </Card.Footer>
    </Card>
  );
};

export default EventItem;
