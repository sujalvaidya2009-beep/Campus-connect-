import { describe, expect, it } from 'vitest';
import { ensureUniqueSlug, slugify } from './slug';

describe('slug generation and uniqueness', () => {
  it('normalizes titles into clean URL slugs', () => {
    expect(slugify('MITAOE Aerospace Club!')).toBe('mitaoe-aerospace-club');
    expect(slugify('  E-Cell & Friends  ')).toBe('e-cell-friends');
    expect(slugify('Café Night')).toBe('cafe-night');
    expect(slugify('   ')).toBe('item');
  });

  it('appends numeric suffix when slug already exists', () => {
    const existing = ['nakshatra', 'nakshatra-2'];
    expect(ensureUniqueSlug('Nakshatra', existing)).toBe('nakshatra-3');
  });

  it('preserves existing slug when editing the same record', () => {
    const existing = ['nakshatra', 'gdg'];
    expect(ensureUniqueSlug('Nakshatra', existing, 'nakshatra')).toBe('nakshatra');
  });
});
