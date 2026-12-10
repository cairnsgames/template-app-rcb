import { CSSProperties, ChangeEvent, Dispatch, ReactNode, RefObject, SetStateAction } from "react";

/**
 * Types for the content PHP API (libraries_php/content/api.php), base `REACT_APP_CONTENT_API`.
 *
 * Item types: 1 image, 2 video, 3 content, 4 overlay card, 5 markdown with image, 6 editable markdown without
 * image, 7 link, 8 image and description, 9 video and description, 10 editable with video, 99 layout.
 */

/** `GET api.php/content/{id}` row. `style` is stored as a JSON string and parsed by `ContentItem`. */
export type ContentRecord = {
  id?: number;
  parent_id?: number | null;
  user_id?: number;
  type: number;
  url?: string;
  title?: string;
  content: string;
  style?: CSSProperties;
  /** Set on layout entries that point at another content row. */
  contentid?: number;
};

/** `POST`/`PUT api.php/content` body: the record with `style` serialised. */
export type SaveContentRequest = Omit<ContentRecord, "style"> & {
  style: string;
};

/** `uploadfile.php` response. */
export type UploadResponse = {
  filename: string;
  success?: string[];
  error?: string | string[];
};

/** Renders layout entries that have no `contentid` (page specific content). */
export type CustomTypeRenderer = (content: unknown) => ReactNode;

export type ContentItemProps = {
  id?: number | string;
  as?: number;
  style?: CSSProperties;
  className?: string;
  customType?: CustomTypeRenderer;
  prefix?: string;
};

export type ContentDisplayProps = ContentItemProps & {
  item: ContentRecord;
  contentid?: number | string;
};

/** Props shared by the display components (`ImageOnly`, `PlainText`, ...). */
export type ContentViewProps = {
  item?: ContentRecord;
  style?: CSSProperties;
  className?: string;
};

export type OverlayCardProps = {
  src?: string;
  title?: string;
  text?: string;
  modified?: string;
  width?: string;
  height?: string;
  style?: CSSProperties;
  item?: ContentRecord;
  className?: string;
  /** Passed by `ContentDisplay`; not used by the card. */
  itemtype?: string;
  id?: number;
};

export type FileSpecs = {
  name?: string;
  size?: number;
  height?: number;
  width?: number;
  type?: string;
};

/** State and actions `ContentDisplay` hands to `ImageEdit`. */
export type ContentEditFields = {
  fileInputRef: RefObject<HTMLInputElement | null>;
  fileSelected: (e?: ChangeEvent<HTMLInputElement>) => void;
  item: ContentRecord;
  setItem: Dispatch<SetStateAction<ContentRecord>>;
  saveItem: () => Promise<void>;
  file: string | undefined;
  setFile: Dispatch<SetStateAction<string | undefined>>;
  fileSpecs: FileSpecs | undefined;
  setFileSpecs: Dispatch<SetStateAction<FileSpecs | undefined>>;
  status: string | undefined;
  setStatus: Dispatch<SetStateAction<string | undefined>>;
  percent: number;
  total: number | undefined;
  loaded: number | undefined;
};

export type ImageEditProps = ContentDisplayProps & ContentEditFields;

/** An entry of a layout (the `content` JSON of a type 99 row). */
export type LayoutEntry = {
  contentid?: number;
  xs?: number;
  md?: number;
  lg?: number;
  title?: string;
  style?: CSSProperties;
  [key: string]: unknown;
};

export type LayoutTab = LayoutEntry & { title: string };

export type LayoutDefinition =
  | { type: "Row"; style?: CSSProperties; content: LayoutEntry[] }
  | { type: "Gallery" | "Slide"; style?: CSSProperties; contents: LayoutEntry[] }
  | { type: "Tour"; style?: CSSProperties; className?: string; tabs: LayoutTab[] };

export type LayoutProps = {
  props: ContentDisplayProps;
};

export type LayoutItemProps = {
  content?: LayoutEntry;
  style?: CSSProperties;
  as?: number;
  className?: string;
  customType?: CustomTypeRenderer;
};

export type MediaProps = {
  src: string;
  alt?: string;
  style?: CSSProperties;
};

export type FileLoaderSuccessHandler<TResult = UploadResponse> = (response: UploadResponse) => TResult;
export type FileLoaderErrorHandler = (message: string) => void;
export type FileLoaderProgressHandler = (percent: number, loaded: number, total: number) => void;
