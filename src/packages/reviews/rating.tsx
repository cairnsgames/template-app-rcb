import Stars from "./stars";
import { useReviews } from "./usereviews";
import { ReviewItemProps } from "./reviews.types";

const Rating = ({ type, id }: ReviewItemProps) => {
  const { data } = useReviews(type, id);

  if (!process.env.REACT_APP_REVIEW_API) {
    console.error("REACT_APP_REVIEW_API not defined");
    return <div>Reviews are not enabled yet</div>;
  }

  return <Stars number={data?.average?.rating} />;
};

export default Rating;
