export function coachRowSize(index: number, count: number, maximum: number): number {
  if (!count) return 1
  const rows = Math.ceil(count / maximum)
  const base = Math.floor(count / rows)
  return index < (count % rows) * (base + 1) ? base + 1 : base
}
