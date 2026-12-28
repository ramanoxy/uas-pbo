export function formatRupiah(nominal: number): string {
  return `Rp ${nominal.toLocaleString('id-ID')}`
}

export function formatShortRupiah(nominal: number): string {
  if (nominal >= 1000 && nominal % 1000 === 0) {
    return `Rp ${nominal / 1000}k`
  }
  return formatRupiah(nominal)
}

export function formatCurrentWib(): string {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${hh}:${mm} WIB`
}
