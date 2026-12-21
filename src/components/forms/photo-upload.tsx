"use client";

import { type ReactElement, useId, useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { MAX_PHOTO_MB, MAX_PHOTOS, PHOTO_TYPES } from "@/lib/schemas/part-request";

interface PhotoUploadProps {
  readonly label: string;
  readonly files: readonly File[];
  readonly onChange: (files: readonly File[]) => void;
  readonly error?: string | null;
}

/** Dashed upload box (screen 5): tap to choose or drop photos; each one is listed and can be removed. */
export function PhotoUpload({ label, files, onChange, error }: PhotoUploadProps): ReactElement {
  const noteId = useId();
  const input = useRef<HTMLInputElement>(null);
  const add = (list: FileList | null): void => {
    if (list?.length) onChange([...files, ...list]);
    // The same photo can be chosen again after it was removed.
    if (input.current) input.current.value = "";
  };
  return (
    <div>
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          add(event.dataTransfer.files);
        }}
        className="flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-md border-2 border-dashed border-gray-300 px-4 py-6 text-center text-body text-gray-500 transition-colors duration-150 hover:border-gray-500 has-focus-visible:border-red-600"
      >
        <Icon name="upload" size={22} />
        {label}
        <input ref={input} type="file" accept={PHOTO_TYPES} multiple aria-describedby={noteId} className="sr-only" onChange={(event) => add(event.target.files)} />
      </label>
      <p id={noteId} role={error ? "alert" : undefined} className={error ? "mt-1.5 text-label text-red-600" : "mt-1.5 text-label text-gray-500"}>
        {error ?? `Up to ${MAX_PHOTOS} photos, ${MAX_PHOTO_MB} MB each. Only our team sees them.`}
      </p>
      {files.length > 0 ? (
        <ul className="mt-2 divide-y divide-gray-200 border-y border-gray-200">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-3 text-body-s">
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((_file, position) => position !== index))} className="flex size-11 items-center justify-center text-gray-500 hover:text-red-600">
                <Icon name="close" size={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
