// "Sat, 26 Dec 2026, 10:58 pm"
export const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

const AVATAR_COLORS = ['#1a73e8', '#e8710a', '#188038', '#a142f4', '#d93025', '#12a4af'];

// Same username always gets the same avatar colour.
export const avatarColor = (name = '') => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};
