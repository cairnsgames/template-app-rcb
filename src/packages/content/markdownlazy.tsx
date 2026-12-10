import { lazy } from "react";
import type { MarkdownPreviewProps } from "@uiw/react-markdown-preview";

/** Lazy-loaded editor, so the (large) CodeMirror bundle is only fetched when content is edited. */
export const MarkdownEditor = lazy(() => import("@uiw/react-markdown-editor"));

/** Lazy-loaded read-only renderer. `MarkdownEditor.Markdown` can't be used directly: a `lazy` component has no static members. */
export const MarkdownView = lazy(() =>
  import("@uiw/react-markdown-editor").then((module) => ({ default: module.default.Markdown })),
);

/** Content authors put an anchor first in headings; drop it so headings render as plain text. */
export const stripHeadingAnchors: MarkdownPreviewProps["rehypeRewrite"] = (node, _index, parent) => {
  if (
    node.type === "element" &&
    node.tagName === "a" &&
    parent &&
    parent.type === "element" &&
    /^h(1|2|3|4|5|6)/.test(parent.tagName)
  ) {
    parent.children = parent.children.slice(1);
  }
};

/** Stored markdown uses a literal `\n`; turn it into real newlines. */
export const toMarkdownSource = (content: string) => content.replace(/\\n/g, "\n");
