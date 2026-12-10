import { getImageSrc } from "../getimagesrc";
import { MarkdownView, stripHeadingAnchors, toMarkdownSource } from "../markdownlazy";
import { ContentViewProps } from "../content.types";

const Markdown = ({ item, style, className }: ContentViewProps) => {
  if (!item) return <div>Loading</div>;

  return (
    <div className={`${className} markdown`} style={style}>
      {item.type === 5 && (
        <img
          className={className}
          src={getImageSrc(item.url)}
          alt={item.title ?? `image ${item.id}`}
          style={{ maxWidth: "100%" }}
        />
      )}
      <MarkdownView source={toMarkdownSource(item.content)} rehypeRewrite={stripHeadingAnchors} />
    </div>
  );
};

export default Markdown;
