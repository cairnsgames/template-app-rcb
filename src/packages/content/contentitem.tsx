import { useState, useEffect } from "react";
import ContentDisplay from "./contentdisplay";
import { apiFetch } from "../../functions/apifetch";
import { ContentItemProps, ContentRecord } from "./content.types";

/** Fetches the content row `id` and renders it with `ContentDisplay`. */
const ContentItem = (props: ContentItemProps) => {
  const { id, as, style, className, customType } = props;
  const [item, setItem] = useState<ContentRecord | undefined>();

  useEffect(() => {
    if (!id) {
      console.warn("No content id recieved");
      return;
    }
    apiFetch<Omit<ContentRecord, "style"> & { style?: string | ContentRecord["style"] }>(
      process.env.REACT_APP_CONTENT_API,
      `api.php/content/${id}`,
    )
      .then((data) => {
        setItem({
          ...data,
          content: data.content || "",
          style: typeof data.style === "string" ? JSON.parse(data.style) : (data.style ?? {}),
        });
      })
      .catch((error) => console.error("Error fetching content:", error));
  }, [id]);

  if (!item) {
    return <div>Loading 2</div>;
  }

  return (
    <ContentDisplay
      {...props}
      as={as}
      item={item}
      style={style}
      className={className}
      customType={customType}
    />
  );
};

export default ContentItem;
