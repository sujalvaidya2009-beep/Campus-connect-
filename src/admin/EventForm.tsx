import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useData, useToast } from '../app/providers/useAppContext';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { EVENT_CATEGORIES, type Category, type Club } from '../data/types';
import { useAdminAuth } from './adminAuthContext';
import { AdminLayout } from './AdminLayout';
import { ImageUploadField } from './ImageUploadField';
import {
  eventFormSchema,
  toDateTimeLocalValue,
  toIsoStringOrUndefined,
  type EventFormValues,
} from './schemas';
import { useUnsavedChangesWarning } from './useUnsavedChangesWarning';

export default function AdminEventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { repository, refresh } = useData();
  const { pushToast } = useToast();
  const { profile } = useAdminAuth();

  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  const lockedClubId = profile?.role === 'club_lead' ? profile.clubId : undefined;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: '',
      category: 'Other',
      summary: '',
      description: '',
      startAt: '',
      endAt: '',
      venue: '',
      posterUrl: '',
      registrationUrl: '',
      clubId: lockedClubId ?? '',
      featured: false,
      status: 'draft',
    },
  });

  useUnsavedChangesWarning(isDirty);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [clubList, eventList] = await Promise.all([
          repository.listClubs(),
          isEditing ? repository.listEvents({ includeDrafts: true }) : Promise.resolve([]),
        ]);
        if (!active) return;
        setClubs(clubList);

        if (isEditing && id) {
          const found = eventList.find((item) => item.id === id);
          if (!found) {
            pushToast('Event not found.', 'error');
            navigate('/admin/events', { replace: true });
            return;
          }
          reset({
            title: found.title,
            category: found.category,
            summary: found.summary ?? '',
            description: found.description ?? '',
            startAt: toDateTimeLocalValue(found.startAt),
            endAt: toDateTimeLocalValue(found.endAt),
            venue: found.venue ?? '',
            posterUrl: found.posterUrl ?? '',
            registrationUrl: found.registrationUrl ?? '',
            clubId: found.clubId ?? lockedClubId ?? '',
            featured: found.featured,
            status: found.status,
          });
        }
      } catch (err) {
        if (!active) return;
        pushToast(err instanceof Error ? err.message : 'Unable to load form data.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [repository, isEditing, id, lockedClubId, reset, pushToast, navigate]);

  const onSubmit = async (values: EventFormValues) => {
    try {
      await repository.upsertEvent({
        id,
        title: values.title,
        category: values.category as Category,
        summary: values.summary || undefined,
        description: values.description || undefined,
        startAt: toIsoStringOrUndefined(values.startAt),
        endAt: toIsoStringOrUndefined(values.endAt),
        venue: values.venue || undefined,
        posterUrl: values.posterUrl || undefined,
        registrationUrl: values.registrationUrl || undefined,
        clubId: lockedClubId ?? (values.clubId || undefined),
        featured: values.featured,
        status: values.status,
      });
      await refresh();
      reset(values);
      pushToast(isEditing ? 'Event updated.' : 'Event created.', 'success');
      navigate('/admin/events');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save event.', 'error');
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      navigate('/admin/events');
    }
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit event' : 'New event'}
      subtitle="All fields except title and category can be added later."
    >
      {loading ? (
        <div className="glass-panel rounded-card p-6 text-sm text-muted">Loading event form...</div>
      ) : (
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="glass-panel space-y-6 rounded-card p-6 sm:p-8"
          noValidate
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="ev-title" className="mb-1.5 block text-sm font-medium text-ink">
                Title *
              </label>
              <input
                id="ev-title"
                type="text"
                {...register('title')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.title ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.title.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="ev-category" className="mb-1.5 block text-sm font-medium text-ink">
                Category *
              </label>
              <select
                id="ev-category"
                {...register('category')}
                className="glass-panel min-h-[48px] w-full rounded-xl bg-bg-2 px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category} className="bg-bg-2 text-ink">
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-club" className="mb-1.5 block text-sm font-medium text-ink">
                Organizing club
              </label>
              <select
                id="ev-club"
                disabled={Boolean(lockedClubId)}
                {...register('clubId')}
                className="glass-panel min-h-[48px] w-full rounded-xl bg-bg-2 px-4 text-sm text-ink focus:border-violet-accent focus:outline-none disabled:opacity-60"
              >
                <option value="" className="bg-bg-2 text-ink">
                  None / Campus-wide
                </option>
                {clubs.map((club) => (
                  <option key={club.id} value={club.id} className="bg-bg-2 text-ink">
                    {club.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ev-start" className="mb-1.5 block text-sm font-medium text-ink">
                Start date &amp; time
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                {...register('startAt')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ev-end" className="mb-1.5 block text-sm font-medium text-ink">
                End date &amp; time
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                {...register('endAt')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.endAt ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.endAt.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ev-venue" className="mb-1.5 block text-sm font-medium text-ink">
                Venue
              </label>
              <input
                id="ev-venue"
                type="text"
                {...register('venue')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ev-summary" className="mb-1.5 block text-sm font-medium text-ink">
                Summary
              </label>
              <input
                id="ev-summary"
                type="text"
                {...register('summary')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.summary ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.summary.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ev-description" className="mb-1.5 block text-sm font-medium text-ink">
                Full description
              </label>
              <textarea
                id="ev-description"
                rows={4}
                {...register('description')}
                className="glass-panel w-full rounded-xl px-4 py-3 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.description ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.description.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ev-reg-url" className="mb-1.5 block text-sm font-medium text-ink">
                Registration URL
              </label>
              <input
                id="ev-reg-url"
                type="url"
                placeholder="https://..."
                {...register('registrationUrl')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink placeholder:text-muted/70 focus:border-violet-accent focus:outline-none"
              />
              {errors.registrationUrl ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.registrationUrl.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <Controller
                name="posterUrl"
                control={control}
                render={({ field }) => (
                  <ImageUploadField
                    id="ev-poster-upload"
                    label="Poster image"
                    bucket="posters"
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/5 p-4">
              <input
                id="ev-featured"
                type="checkbox"
                {...register('featured')}
                className="h-5 w-5 accent-violet-accent"
              />
              <label htmlFor="ev-featured" className="text-sm font-medium text-ink">
                Featured event on homepage
              </label>
            </div>

            <div>
              <label htmlFor="ev-status" className="mb-1.5 block text-sm font-medium text-ink">
                Status
              </label>
              <select
                id="ev-status"
                {...register('status')}
                className="glass-panel min-h-[48px] w-full rounded-xl bg-bg-2 px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              >
                <option value="draft" className="bg-bg-2 text-ink">
                  Draft (hidden publicly)
                </option>
                <option value="published" className="bg-bg-2 text-ink">
                  Published (visible publicly)
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEditing ? 'Save changes' : 'Create event'}
            </Button>
          </div>
        </form>
      )}

      <Dialog
        open={confirmLeaveOpen}
        onClose={() => setConfirmLeaveOpen(false)}
        title="Discard unsaved changes?"
        description="Your edits have not been saved yet."
      >
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmLeaveOpen(false)}>
            Keep editing
          </Button>
          <Button variant="primary" onClick={() => navigate('/admin/events')}>
            Discard changes
          </Button>
        </div>
      </Dialog>
    </AdminLayout>
  );
}
