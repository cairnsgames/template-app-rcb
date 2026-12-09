import { useCallback, useEffect, useState } from "react";
import { useUser } from "../auth/context/useuser";
import { useTenant } from "../tenant/context/usetenant";
import { apiFetch } from "../../functions/apifetch";
import { GetReviewsResponse } from "./reviews.types";

/** Loads the reviews and average rating for one item; `refetch` reloads after a review is added. */
export const useReviews = (type: string, id: number | string) => {
  const { token } = useUser();
  const { tenant } = useTenant();
  const [data, setData] = useState<GetReviewsResponse>();

  const refetch = useCallback(async () => {
    if (!process.env.REACT_APP_REVIEW_API) return;
    const response = await apiFetch<GetReviewsResponse>(
      process.env.REACT_APP_REVIEW_API,
      `getreviews.php?type=${type}&id=${id}`,
      { tenant, token },
    );
    setData(response);
  }, [type, id, tenant, token]);

  useEffect(() => {
    refetch().catch((error: unknown) => console.error("Unable to load reviews", error));
  }, [refetch]);

  return { data, refetch };
};

export default useReviews;
