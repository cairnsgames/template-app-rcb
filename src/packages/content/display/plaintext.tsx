import useShareData from "../../../hooks/useshare";
import { ContentViewProps } from "../content.types";

const PlainText = ({ item, style, className }: ContentViewProps) => {
  const { Share, fileFromUrl } = useShareData(item?.title, item?.content, item?.url);

  if (!item) return <div>Loading</div>;

  return (
    <div className={`${className} plain-text`} style={{ ...style, maxWidth: "100%" }}>
      <h3>
        {item.title}
        <Share item={{ ...item, files: [fileFromUrl(item.url ?? "")] }} className="float-end" />
      </h3>
      <div>{item.content}</div>
    </div>
  );
};

export default PlainText;
