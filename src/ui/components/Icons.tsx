// Schlanke Strich-Icons (24×24, currentColor). Dekorativ → aria-hidden, sonst title setzen.
import type { ComponentChildren } from 'preact';

interface IconProps {
  size?: number;
  title?: string;
  class?: string;
}

function make(paths: ComponentChildren, filled = false) {
  return function Icon({ size = 24, title, class: cls }: IconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden={title ? undefined : 'true'}
        role={title ? 'img' : undefined}
        class={cls}
      >
        {title && <title>{title}</title>}
        {paths}
      </svg>
    );
  };
}

export const Icon = {
  today: make(
    <>
      <circle cx="12" cy="12" r="8" opacity="0.35" />
      <path d="M12 4a8 8 0 0 1 7.4 11" />
    </>,
  ),
  food: make(
    <>
      <path d="M12 7.5c-1.6-1.4-5-1.7-6.5 1.1-1.6 3 .3 8 2.6 10.1 1.2 1.1 2.5 1 3.9.3 1.4.7 2.7.8 3.9-.3 2.3-2.1 4.2-7.1 2.6-10.1-1.5-2.8-4.9-2.5-6.5-1.1z" />
      <path d="M12 7.5c0-2 .9-3.6 3-4.5" />
    </>,
  ),
  scale: make(
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <path d="M8.5 10a5 5 0 0 1 7 0" />
      <path d="M12 9.8l1.3-1.8" />
    </>,
  ),
  coach: make(
    <>
      <path d="M11 3.5l1.7 4.3 4.3 1.7-4.3 1.7L11 15.5l-1.7-4.3L5 9.5l4.3-1.7z" />
      <path d="M18 14l.9 2.1 2.1.9-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z" />
    </>,
  ),
  user: make(
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1.4-3.7 4.2-5.5 7.5-5.5s6.1 1.8 7.5 5.5" />
    </>,
  ),
  plus: make(<path d="M12 5v14M5 12h14" />),
  minus: make(<path d="M5 12h14" />),
  close: make(<path d="M6 6l12 12M18 6L6 18" />),
  check: make(<path d="M5 12.5l4.5 4.5L19 7" />),
  chevronLeft: make(<path d="M15 5l-7 7 7 7" />),
  chevronRight: make(<path d="M9 5l7 7-7 7" />),
  chevronDown: make(<path d="M6 9l6 6 6-6" />),
  camera: make(
    <>
      <path d="M4 8.5h3l1.8-2.7h6.4L17 8.5h3V19H4z" />
      <circle cx="12" cy="13.5" r="3.4" />
    </>,
  ),
  search: make(
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>,
  ),
  star: make(<path d="M12 3.6l2.6 5.2 5.8.9-4.2 4.1 1 5.7L12 16.8l-5.2 2.7 1-5.7-4.2-4.1 5.8-.9z" />),
  starFilled: make(<path d="M12 3.6l2.6 5.2 5.8.9-4.2 4.1 1 5.7L12 16.8l-5.2 2.7 1-5.7-4.2-4.1 5.8-.9z" />, true),
  trash: make(
    <>
      <path d="M4.5 7h15M10 7V4.5h4V7" />
      <path d="M6.5 7l.9 12.5h9.2L17.5 7" />
    </>,
  ),
  edit: make(
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </>,
  ),
  undo: make(
    <>
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </>,
  ),
  send: make(<path d="M12 19V5M6 11l6-6 6 6" />),
  dumbbell: make(<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />),
  play: make(<path d="M8 5.5v13l10.5-6.5z" />, true),
  pause: make(<path d="M8.5 5.5v13M15.5 5.5v13" />),
  video: make(
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="M10.2 9.3v5.4l4.6-2.7z" fill="currentColor" />
    </>,
  ),
  steps: make(
    <>
      <path d="M8.2 3.5c1.8 0 2.8 1.9 2.8 4.3 0 1.9-.7 3.2-.7 4.7H6.1c0-1.5-.7-2.8-.7-4.7 0-2.4 1-4.3 2.8-4.3z" />
      <path d="M6.2 15h4.1v1.4a2 2 0 0 1-4.1 0z" />
      <path d="M15.8 7.5c1.8 0 2.8 1.9 2.8 4.3 0 1.9-.7 3.2-.7 4.7h-4.2c0-1.5-.7-2.8-.7-4.7 0-2.4 1-4.3 2.8-4.3z" />
      <path d="M13.8 19h4.1v.4a2 2 0 0 1-4.1 0z" />
    </>,
  ),
  watch: make(
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="3" />
      <path d="M9 6.5 9.6 3h4.8l.6 3.5M9 17.5l.6 3.5h4.8l.6-3.5M12 9.5V12l1.6 1.2" />
    </>,
  ),
  grip: make(
    <g fill="currentColor" stroke="none">
      <circle cx="9" cy="6" r="1.4" />
      <circle cx="15" cy="6" r="1.4" />
      <circle cx="9" cy="12" r="1.4" />
      <circle cx="15" cy="12" r="1.4" />
      <circle cx="9" cy="18" r="1.4" />
      <circle cx="15" cy="18" r="1.4" />
    </g>,
  ),
  skip: make(<path d="M6 6l12 12M18 6 6 18" />),
  moon: make(<path d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a7.8 7.8 0 1 0 10 10z" />),
  flame: make(<path d="M12 21c-3.8 0-6.8-2.8-6.8-6.5 0-3 2-5.2 3.4-6.9.3 1.9 1.3 3.1 2.5 3.4.1-3.6 1.6-6.4 4-8-.3 2.9 1.4 4.7 2.8 6.4 1.2 1.6 1.9 3.3 1.9 5.1 0 3.7-3 6.5-7 6.5z" />),
  info: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.6v.4" />
    </>,
  ),
  alert: make(
    <>
      <path d="M12 3.8l9 15.7H3z" />
      <path d="M12 10v4.4M12 17.2v.3" />
    </>,
  ),
  download: make(<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />),
  upload: make(<path d="M12 20V9M7 13.5l5-5 5 5M5 4h14" />),
  share: make(
    <>
      <path d="M12 15V3.5M7.5 8L12 3.5 16.5 8" />
      <path d="M5.5 12v8h13v-8" />
    </>,
  ),
  copy: make(
    <>
      <rect x="8.5" y="8.5" width="11.5" height="11.5" rx="2.2" />
      <path d="M15.5 8.5V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v9.5a1 1 0 0 0 1 1h3.5" />
    </>,
  ),
  book: make(
    <>
      <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z" />
      <path d="M5 20.5A2.5 2.5 0 0 1 7.5 18H19v3H7.5" />
    </>,
  ),
  globe: make(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.4 2.6 3.7 5.6 3.7 9s-1.3 6.4-3.7 9c-2.4-2.6-3.7-5.6-3.7-9S9.6 5.6 12 3z" />
    </>,
  ),
  key: make(
    <>
      <circle cx="8" cy="15.5" r="4" />
      <path d="M11 12.5l8.5-8.5M15.5 8l3 3" />
    </>,
  ),
  bolt: make(<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z" />),
  calendar: make(
    <>
      <rect x="4" y="5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M9 3v4M15 3v4" />
    </>,
  ),
  barcode: make(<path d="M4 6v12M7.5 6v12M10 6v12M13.5 6v12M16 6v12M20 6v12" />),
  database: make(
    <>
      <ellipse cx="12" cy="6" rx="7" ry="2.8" />
      <path d="M5 6v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12v6c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-6" />
    </>,
  ),
  repeat: make(
    <>
      <path d="M17 3l3 3-3 3" />
      <path d="M4 12V9.5A3.5 3.5 0 0 1 7.5 6H20M7 21l-3-3 3-3" />
      <path d="M20 12v2.5a3.5 3.5 0 0 1-3.5 3.5H4" />
    </>,
  ),
  target: make(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </>,
  ),
};

export type IconName = keyof typeof Icon;
