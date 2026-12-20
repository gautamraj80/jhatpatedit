"use client";

import { type DragEvent, type KeyboardEvent, useRef, useState } from "react";

import Icon, { type IconName } from "../Icon";

type Props = {
  accept: string;
  multiple?: boolean;
  icon?: IconName;
  title: string;
  hint: string;
  onFiles: (files: File[]) => void;
};

export default function Dropzone({ accept, multiple = false, icon = "upload", title, hint, onFiles }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function handle(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    handle(event.dataTransfer.files);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      input.current?.click();
    }
  }

  return (
    <div
      className={dragging ? "dropzone dragging" : "dropzone"}
      role="button"
      tabIndex={0}
      onClick={() => input.current?.click()}
      onKeyDown={onKeyDown}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <span className="tool-icon">
        <Icon name={icon} size={26} />
      </span>
      <strong>{title}</strong>
      <p>{hint}</p>
      <span className="btn btn-primary" aria-hidden="true">
        Choose {multiple ? "files" : "a file"}
      </span>
      <span className="dropzone-privacy">
        <Icon name="lock" size={15} /> Never uploaded — your file stays on this device
      </span>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          handle(event.target.files);
          event.target.value = ""; // allow picking the same file again
        }}
      />
    </div>
  );
}
