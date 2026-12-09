import React from "react";
import Tracker from "../../tracker/tracker";
import NewsCard from "../../news/newscard";
import NewsThumb from "../../news/newsthumb";
import NewsItem from "../../news/newsitem";
import type { NewsItem as NewsItemType } from "../../news/news.types";
import type { SearchDisplayProps } from "../search.types";

const SearchDisplay: React.FC<SearchDisplayProps> = ({ item: searchItem, onClick, layout }) => {
  // search results for news are the same rows as `NewsItem`, typed loosely by the search package
  const item = searchItem as unknown as NewsItemType;
  if (layout === "card") {
    return <NewsCard item={item} onClick={onClick} />;
  }

  if (layout === "thumb") {
    return <NewsThumb item={item} onClick={onClick} />;
  }

  return (
    <Tracker itemtype="news.card" id={item.id} itemid={item.id}>
      <NewsItem key={String(item.id)} item={item} onClick={onClick} />
    </Tracker>
  );
};

export default SearchDisplay;
