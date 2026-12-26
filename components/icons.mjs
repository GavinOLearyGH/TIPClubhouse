// Small consistent outline icon set (24px grid); decorative, labelled by adjacent text.
const paths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 games:'<path d="M6 7h12a4 4 0 0 1 3.8 3l1 5a3 3 0 0 1-5 3l-3-3H9l-3 3a3 3 0 0 1-5-3l1-5a4 4 0 0 1 4-3zM6 10v4m-2-2h4m8 0h.01m3 2h.01"/>',
 studio:'<path d="m13 3 8 8-3 3-8-8zM10 8l-8 8 4 4 8-8M16 6l2-2 4 4-2 2"/>',
 tipos:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 tiplinks:'<path d="M3 19c4-5 7-4 10-2s6 2 8-1M4 22c4-2 7-2 10-1M12 15V3l7 3-7 3"/>',
 tipdaily:'<path d="M5 21V3m0 1c5-3 9 3 14 0v10c-5 3-9-3-14 0M2 21h9"/>',
 "tipwars-arena":'<path d="m3 3 5 1 13 13-4 4L4 8 3 3Zm18 0-5 1-4 4M8 12l-5 5 4 4 5-5M15 17l4-4M5 15l4 4"/>',
 tipdots:'<rect x="6" y="3" width="13" height="17" rx="2"/><path d="M3 7v13a2 2 0 0 0 2 2h10M10 7h.01m5 4h.01m-5 5h.01"/>',
 tippuzzle:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><path d="M5.5 5.5h1m10 6h1m-7 6h1"/>',
 tipstudio:'<path d="m13 3 8 8-3 3-8-8zM10 8l-8 8 4 4 8-8M16 6l2-2 4 4-2 2"/>',
 tipcoach:'<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5Z"/><path d="M9 11h7m-7 4h4"/>',
 tip7:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 tip9:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 tgn:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4v4H7zm7 0h3m-3 4h3M7 16h10"/>',
 "special-events":'<path d="M8 3h8v8a4 4 0 0 1-8 0zM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 3v5m-4 1h8"/>',
 arrow:'<path d="m9 6 6 6-6 6"/>',external:'<path d="M13 4h7v7m0-7-9 9m7 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>'
};
export const icon=name=>'<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>';
