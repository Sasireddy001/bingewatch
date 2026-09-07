// Slug generation utility

export function generateSlug(title: string, year?: number): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim();

  if (year) {
    return `${baseSlug}-${year}`;
  }

  return baseSlug;
}

export function generateId(type: string, slug: string): string {
  return `${type}-${slug}`;
}
