// Stato della Pre-Home: vive solo nella UI
export const lobby = { view: 'list', selected: null, createSlot: null, classId: 'warrior', name: '', confirm: null };

export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
