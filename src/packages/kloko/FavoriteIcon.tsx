import { CSSProperties, MouseEvent } from "react";
import { Star as Favorite, StarFill as FavoriteFill } from "react-bootstrap-icons";
import { useEvents } from "./context/useevents";

type FavoriteIconProps = {
  event_id: number | string;
  favorite?: number;
  style?: CSSProperties;
};

const FavoriteIcon = ({ event_id, favorite, style }: FavoriteIconProps) => {
  const { toggleFavorite } = useEvents();

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    toggleFavorite(Number(event_id));
  };

  return (
    <button
      type="button"
      className="btn btn-link p-0"
      aria-label={favorite === 1 ? "Unfavorite" : "Favorite"}
      style={style}
      onClick={handleClick}
      data-event-id={event_id}
    >
      {favorite === 1 ? <FavoriteFill size={32} color="purple" /> : <Favorite size={32} color="purple" />}
    </button>
  );
};

export default FavoriteIcon;
