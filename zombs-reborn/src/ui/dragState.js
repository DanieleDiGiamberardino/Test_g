// Trascinamento in corso: lo leggono `setHtml` e il motore, senza importarsi a vicenda
let dragging = false;

export const isDragging = () => dragging;
export const setDragging = (value) => { dragging = Boolean(value); };
