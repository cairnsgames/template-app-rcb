import { getImageSrc } from "../getimagesrc";
import { MarkdownView, stripHeadingAnchors, toMarkdownSource } from "../markdownlazy";
import { ContentViewProps } from "../content.types";

const ImageDescription = ({ item, style, className }: ContentViewProps) => {
  if (!item) return <div>Loading</div>;

  return (
    <div className={`${className} image-description`} style={{ ...style, ...item.style }}>
      <img
        className={className}
        src={getImageSrc(item.url)}
        alt={item.title ?? `image ${item.id}`}
        style={{ maxWidth: "100%" }}
        onError={({ currentTarget }) => {
          currentTarget.onerror = null; // prevents looping
          currentTarget.src = "images/noimage.png";
        }}
      />
      <h3>{item.title}</h3>
      <div>
        <MarkdownView source={toMarkdownSource(item.content)} rehypeRewrite={stripHeadingAnchors} />
      </div>
    </div>
  );
};

export default ImageDescription;
