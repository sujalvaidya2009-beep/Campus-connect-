import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_BYTES, validateImageFile } from './imageUpload';

function makeFile(name: string, type: string, size: number): File {
  const blob = new Blob([new Uint8Array(size)], { type });
  return new File([blob], name, { type });
}

describe('imageUpload validation', () => {
  it('accepts valid jpg, png, and webp files within 5 MB', () => {
    expect(validateImageFile(makeFile('a.jpg', 'image/jpeg', 1024))).toBeNull();
    expect(validateImageFile(makeFile('b.png', 'image/png', 1024))).toBeNull();
    expect(validateImageFile(makeFile('c.webp', 'image/webp', 1024))).toBeNull();
  });

  it('rejects unsupported MIME types and empty files', () => {
    expect(validateImageFile(makeFile('doc.pdf', 'application/pdf', 1024))).toMatch(/Only JPG, PNG, and WebP/);
    expect(validateImageFile(makeFile('empty.png', 'image/png', 0))).toMatch(/empty/i);
  });

  it('rejects files exceeding 5 MB', () => {
    expect(validateImageFile(makeFile('big.webp', 'image/webp', MAX_IMAGE_BYTES + 1))).toMatch(/5 MB/);
  });
});
