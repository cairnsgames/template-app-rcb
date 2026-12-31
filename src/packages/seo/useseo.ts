import { useEffect, useLayoutEffect } from "react";
import useLocation from "../../hooks/uselocation";
import { applySeo } from "./applyseo";
import { getRouteSeo } from "./seometadata";
import { SeoMetadata } from "./seo.types";

/** Applies the default metadata for the current screen. Use once, at the app root. */
export const useRouteSeo = () => {
  const { hash } = useLocation();

  // A layout effect, so that it always runs before the useSeo override of a detail page
  useLayoutEffect(() => {
    applySeo(getRouteSeo(hash));
  }, [hash]);
};

/** Overrides the screen defaults once an item has loaded. Pass null until then. */
export const useSeo = (metadata: SeoMetadata | null) => {
  const { title, description, image } = metadata ?? {};

  useEffect(() => {
    if (title && description) {
      applySeo({ title, description, image });
    }
  }, [title, description, image]);
};
