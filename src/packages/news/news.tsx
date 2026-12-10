import { useNews } from "./context/newscontext";
import NewsItem from "./newsitem";
import NewsThumb from "./newsthumb";
import "./news.scss";
import NewsCard from "./newscard";
import Tracker from "../tracker/tracker";
import { useTranslation } from "react-i18next";
import { Row, Col } from "react-bootstrap";
import LocationSearch from "../../external/LocationSearch";
import TilesLayout from "../layout/Tiles";
import Tile from "../layout/Tile";
import { NewsDisplayLayout, NewsItem as NewsItemType, NewsItemClickHandler, NewsItemsProps, NewsProps } from "./news.types";

const NewsDisplay = ({ item, onClick, layout }: { item: NewsItemType; onClick?: NewsItemClickHandler; layout?: NewsDisplayLayout }) => {
  if (layout === "card") {
    return <NewsCard item={item} onClick={onClick} />;
  }
  if (layout === "thumb") {
    return <NewsThumb item={item} onClick={onClick} />;
  }
  return (
    <Tile>
      <Tracker itemtype="news.card" id={item.id}>
        <NewsItem key={item.id} item={item} onClick={onClick} />
      </Tracker>
    </Tile>
  );
};

export const NewsItems = ({ count, layout, onClick }: NewsItemsProps) => {
  const { newsItems } = useNews();
  const items = newsItems.slice(0, count);

  return (
    <>
      <TilesLayout>
        {items.map((item) => {
          return (
            <NewsDisplay
              key={item.id}
              item={item}
              layout={layout}
              onClick={onClick}
            />
          );
        })}
      </TilesLayout>
    </>
  );
};

const News = ({ layout = "default", items = 99999 }: NewsProps) => {
  const { t } = useTranslation();
  const { setLocation } = useNews();

  const handleItemClick = (id: number) => {
    window.location.hash = `#news/${id}`;
  };

  return (
    <Tracker itemtype="page" id={"news"}>
      <div className="news pakagesNews">
        <div className="text-center">
          <h3>{t("news.latestNews")}</h3>
        </div>
        <Row className="mb-3">
          <Col xs={12} md={12} className="my-2">
            <LocationSearch onSelected={setLocation} />
          </Col>
        </Row>
        <NewsItems count={items} layout={layout} onClick={handleItemClick} />
      </div>
    </Tracker>
  );
};

export default News;
