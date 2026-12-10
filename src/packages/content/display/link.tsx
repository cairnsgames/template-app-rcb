import { ContentViewProps } from "../content.types";

const Link = ({ item }: ContentViewProps) => {
  if (!item) return <div>Loading</div>;

  return <a href={item.url}>{item.title}</a>;
};

export default Link;
