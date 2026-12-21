export type IconName =
  | "arrow" | "compare" | "compress" | "crop" | "down" | "download" | "file" | "flip" | "image" | "lock" | "merge" | "rotateLeft" | "rotateRight" | "trash" | "up" | "upload" | "user" | "zap" | "check" | "menu" | "x";

// Small inline icon set (stroke icons, 24×24 grid) so the app needs no icon dependency.
const PATHS: Record<IconName, React.ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  file: (<><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  image: (<><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>),
  merge: (<><rect x="3" y="7" width="11" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" /></>),
  compress: (<><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" /></>),
  upload: (<><path d="M12 15V3M7 8l5-5 5 5" /><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>),
  download: (<><path d="M12 3v12M7 10l5 5 5-5" /><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>),
  lock: (<><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>),
  rotateLeft: (<><path d="M3 4v6h6" /><path d="M3.5 15a8.5 8.5 0 1 0 2-8.8L3 10" /></>),
  rotateRight: (<><path d="M21 4v6h-6" /><path d="M20.5 15a8.5 8.5 0 1 1-2-8.8L21 10" /></>),
  flip: (<><path d="M12 3v18M8 7 3 12l5 5zM16 7l5 5-5 5z" /></>),
  crop: (<><path d="M6 2v14a2 2 0 0 0 2 2h14M18 22V8a2 2 0 0 0-2-2H2" /></>),
  trash: (<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3" /></>),
  up: <path d="m6 15 6-6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  compare: (<><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 2v20" /></>),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  zap: <path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor" strokeWidth={1.4} />,
};

export default function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      className={className ? `icon ${className}` : "icon"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
