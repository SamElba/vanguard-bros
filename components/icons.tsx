import type { IconName } from "@/lib/site";

// Simple line icons, drawn with SVG paths. They take the text colour (currentColor),
// so className="text-brand" makes them green.
const paths: Record<IconName | "phone" | "camera" | "check" | "menu" | "close", string> = {
  mower: "M3 16h13l2-6h3 M6 16v0 M8 10h8l-2 6 M5 19a2 2 0 1 0 0-.01 M17 19a2 2 0 1 0 0-.01 M11 10 9 4H6",
  weed: "M12 21V10 M12 14C9 13 7 10 7 6c3 1 5 4 5 8Z M12 16c3-1 5-4 5-7-3 1-5 3-5 7Z M5 21c0-3 1-5 3-6 M19 21c0-3-1-5-3-6",
  leaf: "M5 19c0-8 5-14 15-15-1 10-7 15-15 15Z M5 19 13 11",
  hedge: "M4 20h16 M6 20v-4a6 6 0 0 1 12 0v4 M9 10a3 3 0 0 1 6 0 M12 7V4",
  snow: "M12 3v18 M4.2 7.5l15.6 9 M4.2 16.5l15.6-9 M9 4.5 12 7l3-2.5 M9 19.5l3-2.5 3 2.5",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M3 20a6 6 0 0 1 12 0 M16 11a3 3 0 1 0 0-6 M17 14a5 5 0 0 1 4 6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2",
  tag: "M3 12V4h8l10 10-8 8L3 12Z M7.5 8.5h.01",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  camera: "M4 8h3l2-3h6l2 3h3v11H4Z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  check: "M5 13l4 4L19 7",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  close: "M6 6l12 12 M18 6 6 18",
};

export type AnyIcon = keyof typeof paths;

export default function Icon({ name, className = "h-6 w-6" }: { name: AnyIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
