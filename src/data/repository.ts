import { getSupabaseClient } from '../lib/supabase';
import { createLocalAdapter } from './localAdapter';
import { createSupabaseAdapter } from './supabaseAdapter';
import type { DataRepository } from './types';

let singletonRepository: DataRepository | null = null;

export function getRepository(): DataRepository {
  if (singletonRepository) return singletonRepository;

  const requestedSource = (import.meta.env.VITE_DATA_SOURCE as string | undefined) ?? 'local';

  if (requestedSource === 'supabase') {
    const client = getSupabaseClient();
    if (client) {
      singletonRepository = createSupabaseAdapter(client);
      return singletonRepository;
    }
  }

  singletonRepository = createLocalAdapter();
  return singletonRepository;
}
