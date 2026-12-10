import { combineUrlAndPath } from "../../../functions/combineurlandpath";
import { ContentViewProps } from "../content.types";

const VideoOnly = ({ item, className, style }: ContentViewProps) => {
  return (
    <video controls className={`${className} video-only`} style={{ ...style, maxWidth: "90%" }}>
      <source src={combineUrlAndPath(process.env.REACT_APP_FILES, `${item?.url}`)} />
    </video>
  );
};

export default VideoOnly;
