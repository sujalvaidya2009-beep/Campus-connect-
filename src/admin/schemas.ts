import { z } from 'zod';
import { EVENT_CATEGORIES } from '../data/types';
import { isValidExternalUrl } from '../lib/format';

const optionalUrlSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || isValidExternalUrl(val), {
    message: 'Enter a valid http:// or https:// URL.',
  });

export const eventFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Event title is required.').max(120, 'Title is too long.'),
    category: z.enum(EVENT_CATEGORIES as unknown as [string, ...string[]]),
    summary: z.string().trim().max(300, 'Summary must be 300 characters or fewer.'),
    description: z.string().trim().max(5000, 'Description must be 5000 characters or fewer.'),
    startAt: z.string().trim(),
    endAt: z.string().trim(),
    venue: z.string().trim().max(180, 'Venue must be 180 characters or fewer.'),
    posterUrl: z.string().trim(),
    registrationUrl: optionalUrlSchema,
    clubId: z.string().trim(),
    featured: z.boolean(),
    status: z.enum(['draft', 'published']),
  })
  .superRefine((data, ctx) => {
    if (data.startAt && data.endAt) {
      const startMs = new Date(data.startAt).getTime();
      const endMs = new Date(data.endAt).getTime();
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs < startMs) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endAt'],
          message: 'End date/time must be after start date/time.',
        });
      }
    }
  });

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const clubFormSchema = z.object({
  name: z.string().trim().min(1, 'Club name is required.').max(100, 'Name is too long.'),
  category: z.string().trim().min(1, 'Category is required.').max(60, 'Category is too long.'),
  tagline: z.string().trim().max(160, 'Tagline must be 160 characters or fewer.'),
  description: z.string().trim().max(4000, 'Description must be 4000 characters or fewer.'),
  logoUrl: z.string().trim(),
  coverUrl: z.string().trim(),
  instagram: optionalUrlSchema,
  linkedin: optionalUrlSchema,
  website: optionalUrlSchema,
  github: optionalUrlSchema,
  x: optionalUrlSchema,
  youtube: optionalUrlSchema,
});

export type ClubFormValues = z.infer<typeof clubFormSchema>;

export function toDateTimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

export function toIsoStringOrUndefined(localValue: string): string | undefined {
  const trimmed = localValue.trim();
  if (!trimmed) return undefined;
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
