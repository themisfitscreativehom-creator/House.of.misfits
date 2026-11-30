import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './supabaseClient';
import type { Achievement, AchievementWithEvent, HomEvent, RegistrationLink } from '../types';

export const NOT_CONFIGURED_MESSAGE =
  'The database isn’t connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see the README).';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** All events, newest first. `reload` re-fetches (used by the admin page). */
export function useEvents() {
  const [events, setEvents] = useState<HomEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;

    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    (async () => {
      const { data, error: err } = await supabase
        .from('events')
        .select('*')
        .order('event_date', { ascending: false, nullsFirst: false })
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (err) setError(err.message);
      else setEvents((data ?? []) as HomEvent[]);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { events, loading, error, reload };
}

/** One event plus all of its achievements. */
export function useEvent(id: string | undefined) {
  const [event, setEvent] = useState<HomEvent | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setNotFound(false);

    if (!id || !UUID_RE.test(id)) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    (async () => {
      const [eventRes, achRes] = await Promise.all([
        supabase.from('events').select('*').eq('id', id).maybeSingle(),
        supabase
          .from('achievements')
          .select('*')
          .eq('event_id', id)
          .order('created_at', { ascending: true }),
      ]);
      if (cancelled) return;

      if (eventRes.error) setError(eventRes.error.message);
      else if (!eventRes.data) setNotFound(true);
      else setEvent(eventRes.data as HomEvent);

      if (achRes.error) setError(achRes.error.message);
      else setAchievements((achRes.data ?? []) as Achievement[]);

      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  return { event, achievements, loading, error, notFound };
}

/** Achievements tagged to one team, with the name of the event they came from. */
export function useSectorAchievements(sectorSlug: string | undefined) {
  const [achievements, setAchievements] = useState<AchievementWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    if (!sectorSlug) {
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    (async () => {
      const { data, error: err } = await supabase
        .from('achievements')
        .select('*, events(id, name)')
        .eq('sector_slug', sectorSlug)
        .order('created_at', { ascending: false });
      if (cancelled) return;
      if (err) setError(err.message);
      else setAchievements((data ?? []) as unknown as AchievementWithEvent[]);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [sectorSlug]);

  return { achievements, loading, error };
}

/** Registration buttons, in the order set from the admin page. `reload` re-fetches. */
export function useRegistrationLinks() {
  const [links, setLinks] = useState<RegistrationLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;

    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_MESSAGE);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    (async () => {
      const { data, error: err } = await supabase
        .from('registration_links')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });
      if (cancelled) return;
      if (err) setError(err.message);
      else setLinks((data ?? []) as RegistrationLink[]);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { links, loading, error, reload };
}
