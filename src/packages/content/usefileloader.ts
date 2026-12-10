import { ChangeEvent, useRef, useState } from "react";
import { useUser } from "../auth/context/useuser";

import { videoMimeTypes, imageMimeTypes, validateExtension } from "./media";
import { combineUrlAndPath } from "../../functions/combineurlandpath";
import {
  FileLoaderErrorHandler,
  FileLoaderProgressHandler,
  FileLoaderSuccessHandler,
  FileSpecs,
  UploadResponse,
} from "./content.types";

const convertBytes = (bytes?: number) => {
  if (!bytes) {
    return "No file selected";
  }
  if (bytes < 1024) {
    return bytes + " bytes";
  } else if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(2) + " KB";
  } else if (bytes < 1024 * 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  } else {
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  }
};

/**
 * Selects a file, reads its dimensions/size, and uploads it to `uploadfile.php`.
 * `onSuccess` receives the parsed upload response and its return value is what `uploadFile` resolves with.
 */
const useFileLoader = <TResult = UploadResponse>(
  prefix = "FILE",
  onSuccess?: FileLoaderSuccessHandler<TResult>,
  onError?: FileLoaderErrorHandler,
  onProgress?: FileLoaderProgressHandler,
) => {
  const { token } = useUser();
  const url = combineUrlAndPath(process.env.REACT_APP_CONTENT_API, `uploadfile.php?pre=${prefix}`);
  const [fileData, setFileData] = useState<string | undefined>();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  /** Size and dimensions of the selected file. */
  const [file, setFile] = useState<FileSpecs | undefined>();
  const [percent, setPercent] = useState<number | undefined>();
  const [loaded, setLoaded] = useState<number | undefined>();
  const [total, setTotal] = useState<number | undefined>();
  const [status, setStatus] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const isFileSelected = !!fileData;

  const getFileSpecForVideo = (selected: File) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      setFile({
        name: selected.name,
        size: selected.size,
        height: video.videoHeight,
        width: video.videoWidth,
        type: selected.type,
      });
    };
    video.src = URL.createObjectURL(selected);
  };

  const getFileSpecForImage = (selected: File) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      setFile({
        name: selected.name,
        size: selected.size,
        height: img.height,
        width: img.width,
        type: selected.type,
      });
    };
    img.src = URL.createObjectURL(selected);
  };

  const getFileSpec = (selected: File) => {
    if (validateExtension(selected, videoMimeTypes)) {
      getFileSpecForVideo(selected);
    } else if (validateExtension(selected, imageMimeTypes)) {
      getFileSpecForImage(selected);
    } else {
      setFile({});
    }
  };

  const fileSelected = (e: ChangeEvent<HTMLElement>) => {
    setPercent(0);
    setLoaded(0);
    setTotal(0);
    setStatus("");

    const selected = (e.target as HTMLInputElement).files?.[0];
    if (!selected) {
      return;
    }
    setFileData(URL.createObjectURL(selected));
    getFileSpec(selected);
  };

  const ProgressHandler = (e: ProgressEvent) => {
    const progress = (e.loaded / e.total) * 100;
    setPercent(Math.round(progress));
    setLoaded(e.loaded);
    setTotal(e.total);

    if (onProgress) {
      onProgress(progress, e.loaded, e.total);
    }
  };

  const SuccessHandler = (e: ProgressEvent): TResult => {
    const response: UploadResponse = JSON.parse((e.target as XMLHttpRequest).responseText);
    setStatus("File upload complete");
    setPercent(100);
    setLoaded(total);
    setLoading(false);
    if (onSuccess) {
      return onSuccess(response);
    }
    return response as TResult;
  };
  const ErrorHandler = () => {
    setLoading(false);
    setStatus("File upload failed");
    if (onError) {
      onError("File upload failed");
    }
  };
  const AbortHandler = () => {
    setLoading(false);
    setStatus("File upload aborted");
    if (onError) {
      onError("File upload aborted");
    }
  };

  const uploadFile = (files: FileList | File[]) => {
    return new Promise<TResult>((resolve, reject) => {
      setLoading(true);

      const formData = new FormData();
      formData.append("files[]", files[0], files[0].name);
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
      xhr.open("POST", url);
      xhr.setRequestHeader("token", token);
      xhr.send(formData);
    });
  };

  const linkImage = (id: number | string, entity: string, entityid: number | string) => {
    fetch(combineUrlAndPath(process.env.REACT_APP_FILES, `files/${id}`), {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        token: token,
      },
      body: JSON.stringify({
        entity: entity,
        entityid: entityid,
      }),
    });
  };

  return {
    fileData,
    setFileData,
    fileInputRef,
    status,
    percent,
    loaded,
    total,
    file,
    url,
    loading,
    fileSelected,
    uploadFile,
    convertBytes,
    linkImage,
    isFileSelected,
  };
};

export default useFileLoader;
