/** The items in order, in groups of `size`; the last one may be smaller. */
export function toBatches<Item>(
  items: readonly Item[],
  size: number,
): Item[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size),
  )
}
