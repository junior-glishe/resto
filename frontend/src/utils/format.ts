export const fcfa = (n: number) => Math.round(n || 0).toLocaleString('fr-FR') + ' F';
export const img = (f?: string | null, w = 1200) => {
  if (!f) return '';
  return /^(https?:|data:)/.test(f) ? f : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=${w}`;
};
export const esc = (t: unknown) => String(t ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] as string));

export const avgRating = (reviews?: { rating: number }[]) => {
  if (!reviews || !reviews.length) return 0;
  return Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
};
