"use client";

import { useEffect, useMemo, type ChangeEvent } from "react";
import { GALLERY_MAX_MB, GALLERY_PHOTO_TYPES } from "@/lib/gallery";

type Props = {
  label: string;
  file: File | null;
  onChange: (file: File | null) => void;
  onError: (message: string) => void;
};

// One photo slot with a preview, used twice: "Before" and "After".
export default function PhotoField({ label, file, onChange, onError }: Props) {
  // A local preview address for the chosen file (same idea as PhotoPicker).
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!picked) return;
    if (!GALLERY_PHOTO_TYPES.includes(picked.type)) return onError(`${label}: use a JPEG, PNG or WebP photo.`);
    if (picked.size > GALLERY_MAX_MB * 1024 * 1024) return onError(`${label}: photo is over ${GALLERY_MAX_MB} MB.`);
    onError("");
    onChange(picked);
  }

  return (
    <div>
      <span className="block text-sm font-medium text-gray-700">{label}</span>
      <label className="mt-1 flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 text-sm text-gray-500 hover:border-brand">
        {file && preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local preview before upload
          <img src={preview} alt={label} className="h-full w-full object-cover" />
        ) : (
          "+ Choose photo"
        )}
        <input type="file" accept={GALLERY_PHOTO_TYPES.join(",")} onChange={pick} className="sr-only" />
      </label>
      {file && (
        <button type="button" onClick={() => onChange(null)} className="mt-1 text-xs text-gray-500 hover:text-red-600">
          Remove
        </button>
      )}
    </div>
  );
}
