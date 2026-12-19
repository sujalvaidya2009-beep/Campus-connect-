export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return cleaned || 'item';
}

export function ensureUniqueSlug(
  baseInput: string,
  existingSlugs: Iterable<string>,
  currentSlug?: string,
): string {
  const base = slugify(baseInput);
  const taken = new Set<string>();
  for (const slug of existingSlugs) {
    if (currentSlug && slug === currentSlug) continue;
    taken.add(slug);
  }

  if (!taken.has(base)) {
    return base;
  }

  let counter = 2;
  while (taken.has(`${base}-${counter}`)) {
    counter += 1;
  }
  return `${base}-${counter}`;
}
