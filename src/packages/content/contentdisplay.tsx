import { ChangeEvent, useState, useEffect, useMemo, useRef } from "react";
import { Pencil, Save, Eye, X, EyeSlash } from "react-bootstrap-icons";
import { Alert, Button, ButtonGroup } from "react-bootstrap";
import OverlayCard from "./display/overlaycard";
import Tracker from "../tracker/tracker";
import Layout from "./layout";
import ImageOnly from "./display/imageonly";
import VideoOnly from "./display/videoonly";
import PlainText from "./display/plaintext";
import Markdown from "./display/markdown";
import Link from "./display/link";
import ImageDescription from "./display/imagedescription";
import ImageEdit from "./edit/imageedit";
import useTenant from "../tenant/context/usetenant";
import useUser from "../auth/context/useuser";
import { getImageSrc } from "./getimagesrc";
import { apiFetch } from "../../functions/apifetch";
import {
  ContentDisplayProps,
  ContentEditFields,
  ContentRecord,
  FileSpecs,
  SaveContentRequest,
  UploadResponse,
} from "./content.types";

/* Item Types
    1. Image
    2. Video
    3. Content
    4. Overlay Card
    5. Markdown View
    6. Editable Markdown
    7. Link
*/

// TODO: Allow advanced Styling

const contentType = (type: number) => {
  switch (type) {
    case 1:
      return "Image";
    case 2:
      return "Video";
    case 3:
      return "Content";
    case 4:
      return "Overlay Card";
    case 5:
      return "Markdown with Image";
    case 6:
      return "Editable without Image";
    case 10:
      return "Editable with Video";
    case 7:
      return "Link";
    case 8:
      return "Image and Description";
    case 9:
      return "Video and Description";
    case 99:
      return "Layout";
    default:
      return "Unknown";
  }
};

const ContentDisplay = (props: ContentDisplayProps) => {
  const { style, as, prefix = "FILE", customType } = props;
  const [edit, setEdit] = useState<boolean | undefined>();
  const [preview, setPreview] = useState(false);
  const [item, setItem] = useState<ContentRecord>(props.item);
  const { user, token } = useUser();
  const { tenant } = useTenant();

  const [file, setFile] = useState<string | undefined>();
  const [fileSpecs, setFileSpecs] = useState<FileSpecs | undefined>();
  const [percent, setPercent] = useState(0);
  const [loaded, setLoaded] = useState<number | undefined>();
  const [total, setTotal] = useState<number | undefined>();
  const [status, setStatus] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!props.item?.user_id) {
      setEdit(true);
    }
  }, []);

  useEffect(() => {
    if (props.item) {
      setItem(props.item);
    }
  }, [props]);

  const fileSelected = (_e?: ChangeEvent<HTMLInputElement>) => {
    const selected = fileInputRef.current?.files?.[0];
    if (!selected) {
      return;
    }
    setFile(URL.createObjectURL(selected));
    setStatus("File selected");
    setItem({ ...item, url: URL.createObjectURL(selected) });

    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      setFileSpecs({
        name: selected.name,
        size: selected.size,
        height: img.height,
        width: img.width,
        type: selected.type,
      });
    };
    img.src = URL.createObjectURL(selected);
  };

  const ProgressHandler = (e: ProgressEvent) => {
    setPercent(Math.round((e.loaded / e.total) * 100));
    setLoaded(e.loaded);
    setTotal(e.total);
  };

  const SuccessHandler = (e: ProgressEvent) => {
    const response: UploadResponse = JSON.parse((e.target as XMLHttpRequest).responseText);
    setStatus("File upload complete");
    setPercent(100);
    setLoaded(total);
    return response;
  };
  const ErrorHandler = () => {
    setStatus("File upload failed");
  };
  const AbortHandler = () => {
    setStatus("File upload aborted");
  };

  /** Uploads the chosen file (if any); otherwise resolves with the item's existing url. */
  const uploadFile = () => {
    const chosen = fileInputRef.current?.files?.[0];
    if (!chosen) {
      return Promise.resolve<Partial<UploadResponse>>({ filename: item.url });
    }

    return new Promise<UploadResponse>((resolve, reject) => {
      const formData = new FormData();
      formData.append("files[]", chosen, chosen.name);
      const xhr = new XMLHttpRequest();
      xhr.upload.addEventListener("progress", ProgressHandler, false);
      xhr.addEventListener("load", (e) => resolve(SuccessHandler(e)), false);
      xhr.addEventListener(
        "error",
        () => {
          ErrorHandler();
          reject();
        },
        false,
      );
      xhr.addEventListener(
        "abort",
        () => {
          AbortHandler();
          reject();
        },
        false,
      );

      xhr.open("POST", `${process.env.REACT_APP_CONTENT_API}/uploadfile.php?pre=${prefix}`);
      xhr.setRequestHeader("token", token);
      xhr.send(formData);
    });
  };

  const saveItem = async () => {
    try {
      const newfile = await uploadFile();
      const fileName = newfile.filename;
      if (fileName) {
        setItem({ ...item, url: fileName });
      }
      await apiFetch<unknown, SaveContentRequest>(process.env.REACT_APP_CONTENT_API, `api.php/content/${item?.id ?? ""}`, {
        method: item.id ? "PUT" : "POST",
        body: { ...item, url: fileName, style: JSON.stringify(item.style) },
        tenant,
        token,
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setEdit(false);
    } catch (error) {
      console.error("Error saving content:", error);
      setStatus("Saving failed");
    }
  };

  const editFields = useMemo(() => {
    return {
      fileInputRef,
      fileSelected,
      item,
      setItem,
      saveItem,
      file,
      setFile,
      fileSpecs,
      setFileSpecs,
      status,
      setStatus,
      percent,
      total,
      loaded,
    };
  }, [
    fileInputRef,
    fileSelected,
    item,
    setItem,
    saveItem,
    file,
    setFile,
    fileSpecs,
    setFileSpecs,
    status,
    setStatus,
    percent,
    total,
    loaded,
  ]);

  return (
    <Tracker itemtype="content" id={props.id ?? props.contentid ?? props.item.id ?? props.item.contentid}>
      <div style={{ position: "relative" }}>
        {user && user?.id === item?.user_id && (
          <>
            {(edit || !item.id) && (
              <Alert style={{ ...style, height: "50px" }} variant="info">
                <span style={{ fontSize: "20px", fontWeight: "600" }}>
                  Editing
                </span>{" "}
                {preview && <>Previewing Changes</>}
                <ButtonGroup
                  style={{ position: "absolute", top: "5px", right: "20px" }}
                >
                  <Button
                    variant="light"
                    onClick={() => {
                      setEdit(false);
                      setPreview(false);
                      setItem(props.item);
                    }}
                  >
                    <X />
                  </Button>
                  {(edit || !item.id) && (
                    <Button onClick={() => saveItem()}>
                      <Save />
                    </Button>
                  )}
                  {(edit || !item.id) && (
                    <Button onClick={() => setPreview(!preview)}>
                      {preview ? <EyeSlash /> : <Eye />}
                    </Button>
                  )}
                </ButtonGroup>
              </Alert>
            )}
            {(!edit && item.id) && (
              <Button
                style={{
                  position: "absolute",
                  top: "20px",
                  right: "20px",
                  zIndex: 99,
                }}
                variant="light"
                onClick={() => {
                  setEdit(!edit);
                }}
              >
                {!edit ? <Pencil /> : <X />}
              </Button>
            )}
          </>
        )}
        {(as ?? item?.type) === 1 &&
          ((edit || !item.id) && !preview ? (
            <ImageEdit {...props} {...editFields} />
          ) : (
            <ImageOnly {...props} item={item} />
          ))}
        {item?.type === 2 && <VideoOnly {...props} />}
        {(as ?? item?.type) === 3 &&
          ((edit || !item.id) && !preview ? (
            <ImageEdit {...props} {...editFields} />
          ) : (
            <PlainText {...props} />
          ))}
        {(as ?? item?.type) === 4 &&
          ((edit || !item.id) && !preview ? (
            <ImageEdit {...props} {...editFields} />
          ) : (
            <OverlayCard
              itemtype="content"
              id={item.id}
              title={item.title}
              src={getImageSrc(item?.url)}
              style={{ ...item.style }}
            />
          ))}
        {(item?.type === 5 || item?.type === 6) &&
          ((edit || !item.id) && !preview ? (
            <ImageEdit {...props} {...editFields} />
          ) : (
            <Markdown {...props} item={item} />
          ))}
        {item?.type === 7 && <Link {...props} />}
        {(as ?? item?.type) === 8 &&
          ((edit || !item.id) && !preview ? (
            <ImageEdit {...props} {...editFields} />
          ) : (
            <ImageDescription {...props} item={item} />
          ))}
        {item?.type === 99 && (
          <Layout props={props} />
        )}
      </div>
    </Tracker>
  );
};

export default ContentDisplay;
