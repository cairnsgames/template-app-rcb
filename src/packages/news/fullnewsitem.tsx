import "./fullnewsitem.scss";
import { useNews } from "./context/newscontext";
import HighlightText from "../../components/highlighttext";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import Tracker from "../tracker/tracker";
import { FullNewsItemProps } from "./news.types";
import { useSeo } from "../seo/useseo";
import { toDescription } from "../seo/applyseo";

const FullNewsItem = ({ id }: FullNewsItemProps) => {
  const { getNewsById } = useNews();
  const item = id === undefined ? undefined : getNewsById(id);

  useSeo(
    item
      ? {
          title: `${item.title} | Juzt.Dance`,
          description: toDescription(item.body || item.title),
          image: item.image_url
            ? combineUrlAndPath(process.env.REACT_APP_FILES, item.image_url)
            : undefined,
        }
      : null
  );

  if (!item) {
    return <div>News item not found</div>;
  }

  return (
    <Tracker itemtype="news.detail" id={id}>
    
    <div className="full-news-item">
      {item.image_url && (
        <img src={combineUrlAndPath(process.env.REACT_APP_FILES,`${item.image_url}`)} alt={item.title} className="full-news-image" 
        style={{maxHeight: "70vh", objectFit: 'contain' }}/>
      )}
      <h2>
        <HighlightText text={item.title} />
      </h2>
      <div className="news-footer">
        <span>{item.author} {item.phone ? <span>({item.phone})</span> : null}</span>
        <span>{new Date(item.date).toLocaleDateString()}</span>
      </div>
      <p>
        <HighlightText text={item.body} terms={{"juzt.dance": "juztdance", "article": "text-event"}}/>
      </p>
    </div>
    </Tracker>
  );
};

export default FullNewsItem;
