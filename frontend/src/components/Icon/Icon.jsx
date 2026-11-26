// Ícones SVG desenhados à mão (grade 24 x 24, traço arredondado).

const PONTO = { fill: "currentColor", stroke: "none" };

const ICONES = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M4.5 7h15M9.5 7V4.8h5V7" />
      <path d="M6.5 7l.9 12.2h9.2L17.5 7M10.2 10.5v5.5M13.8 10.5v5.5" />
    </>
  ),
  star: <path d="m12 3.6 2.55 5.2 5.7.83-4.12 4.02.97 5.68L12 16.65l-5.1 2.68.97-5.68L3.75 9.63l5.7-.83z" />,
  moon: <path d="M19.8 14.6A8 8 0 0 1 9.4 4.2a8 8 0 1 0 10.4 10.4z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5 7 7M17 17l1.5 1.5M5.5 18.5 7 17M17 7l1.5-1.5" />
    </>
  ),
  power: (
    <>
      <path d="M12 3.2v8" />
      <path d="M6.6 6.6a7.6 7.6 0 1 0 10.8 0" />
    </>
  ),
  dice: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3.6" />
      <circle cx="8.7" cy="8.7" r="1.25" {...PONTO} />
      <circle cx="15.3" cy="8.7" r="1.25" {...PONTO} />
      <circle cx="12" cy="12" r="1.25" {...PONTO} />
      <circle cx="8.7" cy="15.3" r="1.25" {...PONTO} />
      <circle cx="15.3" cy="15.3" r="1.25" {...PONTO} />
    </>
  ),
  chevronLeft: <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />,
  chevronRight: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  arrowLeft: <path d="M19.5 12h-15m6.5-6.5L4.5 12l6.5 6.5" />,
  close: <path d="M6.5 6.5l11 11m0-11-11 11" />,
  sortAsc: <path d="M7 19.5v-15m0 0L3.8 7.7M7 4.5l3.2 3.2M13.5 7.5h3M13.5 12h5M13.5 16.5h7" />,
  sortDesc: <path d="M7 4.5v15m0 0-3.2-3.2M7 19.5l3.2-3.2M13.5 7.5h7M13.5 12h5M13.5 16.5h3" />,
  pokeball: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h5.7m5.6 0h5.7" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8.3" r="3.3" />
      <path d="M3.4 19.6a5.6 5.6 0 0 1 11.2 0" />
      <path d="M15.4 5.3a3.3 3.3 0 0 1 0 6.1M17.4 14.2a5.6 5.6 0 0 1 3.2 5.4" />
    </>
  ),
  badge: (
    <>
      <circle cx="12" cy="9.5" r="5.5" />
      <path d="m8.6 13.8-1.3 6.7L12 18l4.7 2.5-1.3-6.7" />
    </>
  ),
  bolt: <path d="M13.2 2.8 5.2 13.4h6l-1.1 7.8 8-10.6h-6z" />,
  alert: (
    <>
      <path d="M12 3.8 2.9 19.6h18.2z" />
      <path d="M12 10v4.1" />
      <circle cx="12" cy="16.9" r="1.05" {...PONTO} />
    </>
  ),
  refresh: (
    <>
      <path d="M19.4 12.6a7.5 7.5 0 1 1-2.1-5.9" />
      <path d="M19.6 4.3v4.6H15" />
    </>
  ),
  arrowRight: <path d="M4.5 12h15m-6.5-6.5 6.5 6.5-6.5 6.5" />,
  bookmark: <path d="M6.5 3.8h11v16.6L12 16.6l-5.5 3.8z" />,
  book: (
    <>
      <path d="M4 5.2c2.9-1.3 5.6-1.1 8 .7v14c-2.4-1.8-5.1-2-8-.7z" />
      <path d="M20 5.2c-2.9-1.3-5.6-1.1-8 .7v14c2.4-1.8 5.1-2 8-.7z" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3.6 8.5 4.6-8.5 4.6-8.5-4.6z" />
      <path d="m3.5 12.2 8.5 4.6 8.5-4.6M3.5 16.2l8.5 4.6 8.5-4.6" />
    </>
  ),
  cloudOff: (
    <>
      <path d="M7.2 18.5h9.6a3.7 3.7 0 0 0 .9-7.3 5.7 5.7 0 0 0-10.8-1.7 4.6 4.6 0 0 0 .3 9z" />
      <path d="m4 4 16 16" />
    </>
  ),
};

/**
 * @param {{ name: keyof typeof ICONES, size?: number, filled?: boolean, title?: string, className?: string }} props
 * Sem title o ícone é decorativo (aria-hidden).
 */
export default function Icon({ name, size = 20, filled = false, title, className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : "true"}
    >
      {title && <title>{title}</title>}
      {ICONES[name]}
    </svg>
  );
}
