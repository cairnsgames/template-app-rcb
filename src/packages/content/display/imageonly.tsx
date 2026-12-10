import { getImageSrc } from "../getimagesrc";
import { ContentViewProps } from "../content.types";

const ImageOnly = ({ item, className, style }: ContentViewProps) => {
  return (
    <img
      className={`${className ?? ""} image-only`}
      style={{ ...style, maxWidth: "100%" }}
      src={getImageSrc(item?.url)}
      alt={item?.title ?? `image ${item?.id}`}
      onError={({ currentTarget }) => {
        currentTarget.onerror = null; // prevents looping
        currentTarget.src = "images/noimage.png";
      }}
    />
  );
};

export default ImageOnly;
