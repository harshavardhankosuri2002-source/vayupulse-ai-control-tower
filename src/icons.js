const I = {
  again: '<path d="M2 6h11v10H2zM13 9h4l3 3.500V16h-7z"/><circle cx="6.500" cy="17.500" r="1.800"/><circle cx="16.500" cy="17.500" r="1.800"/>',
  fix: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.400"/>',
  call: '<path d="M6 3h3l2 5-2.200 1.600a12 12 0 0 0 5.600 5.600L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
  back: '<path d="M9 5 4 10l5 5"/><path d="M4 10h10a5.500 5.500 0 0 1 0 11h-3"/>', undo: '<path d="M4 4v6h6"/><path d="M4.600 10A8 8 0 1 1 5 16"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', note: '<path d="M4 4h16v12H10l-5 4v-4H4z"/><path d="M8 8.500h8M8 11.500h5"/>',
  chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', send: '<path d="M12 20V5M6 11l6-6 6 6"/>',
};
export const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
