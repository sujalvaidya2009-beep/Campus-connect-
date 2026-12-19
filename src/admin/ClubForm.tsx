import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useData, useToast } from '../app/providers/useAppContext';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { AdminLayout } from './AdminLayout';
import { ImageUploadField } from './ImageUploadField';
import { clubFormSchema, type ClubFormValues } from './schemas';
import { useUnsavedChangesWarning } from './useUnsavedChangesWarning';

export default function AdminClubFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { repository, refresh } = useData();
  const { pushToast } = useToast();

  const [loading, setLoading] = useState(isEditing);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ClubFormValues>({
    resolver: zodResolver(clubFormSchema),
    defaultValues: {
      name: '',
      category: 'Technical',
      tagline: '',
      description: '',
      logoUrl: '',
      coverUrl: '',
      instagram: '',
      linkedin: '',
      website: '',
      github: '',
      x: '',
      youtube: '',
    },
  });

  useUnsavedChangesWarning(isDirty);

  useEffect(() => {
    if (!isEditing || !id) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const list = await repository.listClubs();
        if (!active) return;
        const found = list.find((item) => item.id === id);
        if (!found) {
          pushToast('Club not found.', 'error');
          navigate('/admin/clubs', { replace: true });
          return;
        }
        reset({
          name: found.name,
          category: found.category,
          tagline: found.tagline ?? '',
          description: found.description ?? '',
          logoUrl: found.logoUrl ?? '',
          coverUrl: found.coverUrl ?? '',
          instagram: found.socials.instagram ?? '',
          linkedin: found.socials.linkedin ?? '',
          website: found.socials.website ?? '',
          github: found.socials.github ?? '',
          x: found.socials.x ?? '',
          youtube: found.socials.youtube ?? '',
        });
      } catch (err) {
        if (!active) return;
        pushToast(err instanceof Error ? err.message : 'Unable to load club.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [repository, isEditing, id, reset, pushToast, navigate]);

  const onSubmit = async (values: ClubFormValues) => {
    try {
      await repository.upsertClub({
        id,
        name: values.name,
        category: values.category,
        tagline: values.tagline || undefined,
        description: values.description || undefined,
        logoUrl: values.logoUrl || undefined,
        coverUrl: values.coverUrl || undefined,
        socials: {
          instagram: values.instagram || undefined,
          linkedin: values.linkedin || undefined,
          website: values.website || undefined,
          github: values.github || undefined,
          x: values.x || undefined,
          youtube: values.youtube || undefined,
        },
      });
      await refresh();
      reset(values);
      pushToast(isEditing ? 'Club updated.' : 'Club created.', 'success');
      navigate('/admin/clubs');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not save club.', 'error');
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      navigate('/admin/clubs');
    }
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit club' : 'New club'}
      subtitle="Leave description, images, or social links empty if not yet available."
    >
      {loading ? (
        <div className="glass-panel rounded-card p-6 text-sm text-muted">Loading club form...</div>
      ) : (
        <form
          onSubmit={(event) => void handleSubmit(onSubmit)(event)}
          className="glass-panel space-y-6 rounded-card p-6 sm:p-8"
          noValidate
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="club-name" className="mb-1.5 block text-sm font-medium text-ink">
                Club name *
              </label>
              <input
                id="club-name"
                type="text"
                {...register('name')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.name ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="club-category" className="mb-1.5 block text-sm font-medium text-ink">
                Category *
              </label>
              <input
                id="club-category"
                type="text"
                {...register('category')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
              {errors.category ? (
                <p role="alert" className="mt-1 text-xs text-red-300">
                  {errors.category.message}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="club-tagline" className="mb-1.5 block text-sm font-medium text-ink">
                Short tagline
              </label>
              <input
                id="club-tagline"
                type="text"
                {...register('tagline')}
                className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="club-description" className="mb-1.5 block text-sm font-medium text-ink">
                Description
              </label>
              <textarea
                id="club-description"
                rows={4}
                {...register('description')}
                className="glass-panel w-full rounded-xl px-4 py-3 text-sm text-ink focus:border-violet-accent focus:outline-none"
              />
            </div>

            <Controller
              name="logoUrl"
              control={control}
              render={({ field }) => (
                <ImageUploadField
                  id="club-logo-upload"
                  label="Logo image"
                  bucket="club-assets"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />

            <Controller
              name="coverUrl"
              control={control}
              render={({ field }) => (
                <ImageUploadField
                  id="club-cover-upload"
                  label="Cover image"
                  bucket="club-assets"
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          <fieldset className="space-y-4 border-t border-white/10 pt-5">
            <legend className="font-display text-base font-semibold text-ink">Social links</legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  { key: 'website', label: 'Website' },
                  { key: 'instagram', label: 'Instagram' },
                  { key: 'linkedin', label: 'LinkedIn' },
                  { key: 'github', label: 'GitHub' },
                  { key: 'x', label: 'X' },
                  { key: 'youtube', label: 'YouTube' },
                ] as const
              ).map(({ key, label }) => (
                <div key={key}>
                  <label
                    htmlFor={`club-social-${key}`}
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    {label}
                  </label>
                  <input
                    id={`club-social-${key}`}
                    type="url"
                    placeholder="https://..."
                    {...register(key)}
                    className="glass-panel min-h-[48px] w-full rounded-xl px-4 text-sm text-ink placeholder:text-muted/70 focus:border-violet-accent focus:outline-none"
                  />
                  {errors[key] ? (
                    <p role="alert" className="mt-1 text-xs text-red-300">
                      {errors[key]?.message}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              {isEditing ? 'Save changes' : 'Create club'}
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
          <Button variant="primary" onClick={() => navigate('/admin/clubs')}>
            Discard changes
          </Button>
        </div>
      </Dialog>
    </AdminLayout>
  );
}
