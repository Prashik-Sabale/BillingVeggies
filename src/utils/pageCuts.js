/**
 * Where to split a tall invoice into pages. `breaks` are the heights at which a cut
 * is safe (the top of each row), so no line of text is sliced in half.
 */
export function pageCuts(breaks, total, pageHeight) {
  const cuts = [0]
  let start = 0
  while (total - start > pageHeight) {
    const limit = start + pageHeight
    const safe = breaks.filter((y) => y > start && y <= limit)
    start = safe.length ? Math.max(...safe) : limit
    cuts.push(start)
  }
  return [...cuts, total]
}
