export function catMatchesFmt(value: string, selFmts: string[]): boolean {
  if (!selFmts.length) return true;
  const v = value.trim().toUpperCase();
  return selFmts.some((pfx) => {
    if (v.length <= pfx.length) return false;
    if (v.substring(0, pfx.length) !== pfx) return false;
    return /[\d_]/.test(v.charAt(pfx.length));
  });
}
