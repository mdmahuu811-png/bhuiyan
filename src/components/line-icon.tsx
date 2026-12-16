// Iteration 72: Ajgubi light/thin pattern — one monochrome outline set
// everywhere (16-22px, stroke 2, slate grey, near-black hover, white on
// violet). No emoji, no background box; color inherits from the row.
const P: Record<string, React.ReactNode> = {
  bell: <><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/></>,
  receipt: <><path d="M6 3h12v18l-2-1.4L14 21l-2-1.4L10 21l-2-1.4L6 21Z"/><path d="M9 8h6M9 12h6"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.8-4.8"/></>,
  megaphone: <><path d="m3 11 14-5v12L3 13Z"/><path d="M7 13.5V19a1.5 1.5 0 0 0 3 0v-4.2"/></>,
  check: <path d="m4.5 12.5 5 5L19.5 7"/>,
  clapper: <><rect x="3" y="9" width="18" height="11" rx="2"/><path d="m3.5 9 1.6-5h15L21.5 9"/><path d="m8 4.2-1.8 4.8M13.5 4.2l-1.8 4.8M19 4.2l-1.8 4.8"/></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></>,
  calc: <><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></>,
  chat: <path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z"/>,
  heart: <path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 3.7-3.5 6.9-8.5 10.9Z"/>,
  tag: <><path d="M3.5 3.5H12L20.5 12a2 2 0 0 1 0 2.8l-5.7 5.7a2 2 0 0 1-2.8 0L3.5 12Z"/><circle cx="8" cy="8" r="1.2"/></>,
  pin: <><path d="M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21Z"/><circle cx="12" cy="10.5" r="2.3"/></>,
  users: <><circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><path d="M16 5.4a3.5 3.5 0 0 1 0 6.2M17.8 14.2A6.2 6.2 0 0 1 21.2 20"/></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9Z"/>,
  play: <><circle cx="12" cy="12" r="9"/><path d="m10 8.5 6 3.5-6 3.5Z"/></>,
  building: <><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h.01M12 7h.01M15 7h.01M9 11h.01M12 11h.01M15 11h.01M10 21v-4h4v4"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
  box: <><path d="M21 8.2 12 3 3 8.2v7.6L12 21l9-5.2Z"/><path d="m3.3 8.3 8.7 5 8.7-5"/><path d="M12 13.3V21"/></>,
  wallet: <><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/><circle cx="16.5" cy="15" r="1" fill="currentColor" stroke="none"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3A2.6 2.6 0 1 1 12 12.6V14"/><path d="M12 17.2h.01"/></>,
  share: <><circle cx="6" cy="12" r="2.6"/><circle cx="17.5" cy="5.5" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="m8.4 10.8 6.7-4M8.4 13.2l6.7 4"/></>,
  shield: <><path d="M12 3 5 5.8v5.4c0 4.6 3 7.7 7 9.8 4-2.1 7-5.2 7-9.8V5.8Z"/><path d="m9 11.8 2.2 2.2L15.5 9.7"/></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/></>,
  sparkles: <><path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7Z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8Z"/></>,
  camera: <><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z"/><circle cx="12" cy="14" r="3.5"/></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m4 18 5.5-5.5 3 3L17 11l3 3.5"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></>,
  chevron: <path d="m6 9.5 6 6 6-6"/>,
  chevR: <path d="m9.5 6 6 6-6 6"/>,
  dollar: <><circle cx="12" cy="12" r="9"/><path d="M12 6.5v11M15 8.6c-.7-1-1.8-1.4-3-1.4-1.7 0-3 .9-3 2.3 0 3.4 6.2 1.8 6.2 4.6 0 1.4-1.4 2.4-3.2 2.4-1.3 0-2.5-.6-3.2-1.6"/></>,
  checkcheck: <><path d="m2.5 13 4 4L15 8.5"/><path d="m10 17 1.5 1.5L20 10"/></>,
  bag: <><path d="M5 8h14l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.8H8a1.8 1.8 0 0 1-1.8-1.8Z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8A2 2 0 0 1 21 9.5v8A2 2 0 0 1 19 19.5H5A2 2 0 0 1 3 17.5Z"/>,
  save: <><path d="M5 3h11l3 3v15H5Z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></>,
  send: <><path d="M21 3 10.2 13.8"/><path d="M21 3 14.5 21l-4.3-7.2L3 9.5Z"/></>,
  download: <><path d="M12 3v12"/><path d="m7 10.5 5 5 5-5"/><path d="M4 20h16"/></>,
  briefcase: <><rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V6a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v1.5"/><path d="M3 13h18"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></>,
  phone: <path d="M5 4h4l1.5 4.5L8 10a12 12 0 0 0 6 6l1.5-2.5L20 15v4a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  upload: <><path d="M12 16V4"/><path d="m7 8.5 5-5 5 5"/><path d="M4 20h16"/></>,
  coin: <><circle cx="12" cy="12" r="9"/><path d="M9.5 8.5h5M9.5 11.5h5M10 8.5c2.5 0 4 1.2 4 3s-1.6 3-4.5 3L14 19"/></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.4"/></>,
  crown: <path d="m3.5 18 1.8-9L10 13l2-6 2 6 4.7-4 1.8 9Z"/>,
  trash: <><path d="M4 7h16M9.5 7V4h5v3M6.5 7l1 13.5h9L17.5 7"/><path d="M10 11v6M14 11v6"/></>,
  monitor: <><rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.5h6M12 16.5v4"/></>,
  volume: <><path d="M4 10v4h3.5L12 18V6l-4.5 4Z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></>,
  gear: <><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/><circle cx="12" cy="12" r="3"/></>,
  scale78: <><path d="M12 3v18M6 21h12M12 6H5m7 0h7"/><path d="m5 6-2.5 6a3.5 3.5 0 0 0 5 0Z"/><path d="m19 6-2.5 6a3.5 3.5 0 0 0 5 0Z"/></>,
  back: <path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>,
  doc: <><path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></>,
  logout: <><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="m16 17 5-5-5-5M21 12H9"/></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16"/>,
  sun184: <><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4 19 19M19 5l-1.6 1.6M6.6 17.4 5 19"/></>,
  moon184: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>,
};
export function LineIcon({ name, size = 20, filled = false }: { name: string; size?: number; filled?: boolean }) {
  return (
    <svg className="line-icon72" width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {P[name] || P.check}
    </svg>
  );
}
