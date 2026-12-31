import { DEFAULT_IMAGE, SITE_URL } from "./seometadata";
import { SeoMetadata } from "./seo.types";

const DESCRIPTION_LENGTH = 160;

/** Strips HTML and markdown from user content and trims it to snippet length. */
export const toDescription = (text: string): string => {
  const plain = text
    .replace(/<[^>]*>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#*_`>~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > DESCRIPTION_LENGTH
    ? `${plain.slice(0, DESCRIPTION_LENGTH - 3).trimEnd()}...`
    : plain;
};

const setMeta = (attribute: "name" | "property", key: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
};

export const applySeo = ({ title, description, image }: SeoMetadata) => {
  const imageUrl = new URL(image || DEFAULT_IMAGE, SITE_URL).href;

  document.title = title;
  setMeta("name", "description", description);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:image", imageUrl);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", imageUrl);
};
