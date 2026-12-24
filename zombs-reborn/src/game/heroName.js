export const NAME_MAX = 16;
export const cleanName = (name) => (typeof name === 'string' ? name.trim().slice(0, NAME_MAX) : '');
