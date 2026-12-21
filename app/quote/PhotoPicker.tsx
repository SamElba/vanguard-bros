"use client";
// Lets the visitor add photos one batch at a time, see them, and remove any.

import { useEffect, useMemo, type ChangeEvent } from "react";
import { MAX_PHOTOS, MAX_PHOTO_MB, photoType } from "./quote";

type Props = {
  photos: File[];
  onChange: (photos: File[]) => void;
  onError: (message: string) => void;
};

export default function PhotoPicker({ photos, onChange, onError }: Props) {
  // Make a temporary local URL for each photo so the browser can show a preview.
  const previews = useMemo(() => photos.map((file) => URL.createObjectURL(file)), [photos]);

  // Free those URLs again when the photos change or the form goes away.
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = ""; // clear the input so the same photo can be picked again later

    for (const file of picked) {
      if (!photoType(file)) return onError(`"${file.name}" isn't a JPEG, PNG, WebP or HEIC photo.`);
      if (file.size > MAX_PHOTO_MB * 1024 * 1024) {
        return onError(`"${file.name}" is over ${MAX_PHOTO_MB} MB.`);
      }
    }
    if (photos.length + picked.length > MAX_PHOTOS) {
      return onError(`You can add up to ${MAX_PHOTOS} photos.`);
    }
    onError("");
    onChange([...photos, ...picked]); // keep the old ones and add the new ones
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, i) => i !== index));
  }

  return (
    <div>
      <span className="block text-sm font-medium text-gray-700">
        Photos of the yard (optional, up to {MAX_PHOTOS})
      </span>

      {photos.length > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map((file, i) => (
            <li key={previews[i]} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- local previews, not site images */}
              <img
                src={previews[i]}
                alt={file.name}
                className="aspect-square w-full rounded-lg border border-gray-200 bg-gray-100 object-cover"
              />
              <button
                type="button"
                onClick={() => removePhoto(i)}
                aria-label={`Remove ${file.name}`}
                className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-gray-800 text-sm leading-6 text-white hover:bg-red-600"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.length < MAX_PHOTOS && (
        <label className="mt-2 inline-block cursor-pointer rounded-lg border border-dashed border-gray-400 px-4 py-2 text-sm hover:border-brand hover:text-brand">
          + Add photos
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic,.heic"
            onChange={addPhotos}
            className="sr-only"
          />
        </label>
      )}
    </div>
  );
}
