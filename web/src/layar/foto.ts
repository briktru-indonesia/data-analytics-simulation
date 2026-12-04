// Sumber foto tokoh: hanya path lokal di web/public (offline). URL luar atau ".." ditolak → avatar inisial.
export function sumberFoto(foto?: string): string | null {
  if (!foto) return null;
  if (/^[a-z][a-z0-9+.-]*:/i.test(foto) || foto.startsWith('//')) return null;
  if (foto.split('/').includes('..')) return null;
  return foto.startsWith('/') ? foto : `/${foto}`;
}
