// Shared by the admin gallery pages now, and the public gallery next sitting.

export const GALLERY_BUCKET = "gallery";
export const GALLERY_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const GALLERY_MAX_MB = 15;

export type GalleryProject = {
  id: string;
  created_at: string;
  title: string;
  service: string;
  neighbourhood: string | null;
  description: string | null;
  completed_on: string | null;
  before_path: string | null;
  after_path: string;
  featured: boolean;
  published: boolean;
  quote_id: string | null;
};

// The bucket is public, so a photo's address can be built from its path.
export function galleryPhotoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${GALLERY_BUCKET}/${path}`;
}
