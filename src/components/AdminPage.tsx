import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { LogOut, Pencil, Trash2 } from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import PageShell from './PageShell';
import { supabase } from '../lib/supabaseClient';
import { useEvents, useRegistrationLinks } from '../lib/hooks';
import { formatEventDate } from '../lib/format';
import { SECTORS } from '../data/sectors';
import type { Achievement, HomEvent, RegistrationLink } from '../types';

const BUCKET = 'event-images';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const inputCls =
  'w-full rounded-lg bg-white/10 border border-white/15 px-4 py-2.5 text-sm outline-none focus:border-white/40';
const primaryBtn =
  'rounded-full bg-white text-black text-xs uppercase font-semibold px-6 py-3 disabled:opacity-50 w-fit';
const ghostBtn =
  'rounded-full border border-white/30 text-white text-xs uppercase font-semibold px-6 py-3 hover:bg-white/10 w-fit';
const labelCls = 'block text-xs uppercase text-white/50 mb-2';
const sectionLabel = 'uppercase text-white/60 text-xs mb-5';

function errMsg(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message);
  return 'Something went wrong.';
}

/** Deletes an uploaded image from Storage, given its public URL. Failures are ignored on purpose. */
async function removeStoredImage(url: string) {
  const marker = `/${BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return;
  const path = decodeURIComponent(url.slice(i + marker.length).split('?')[0]);
  await supabase.storage.from(BUCKET).remove([path]);
}

export default function AdminPage() {
  // undefined = still checking, null = signed out
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <PageShell maxWidth="max-w-3xl">
      <h1
        className="uppercase mb-10"
        style={{ fontFamily: 'Anton, sans-serif', fontSize: 'clamp(32px, 6vw, 56px)', letterSpacing: '-0.02em' }}
      >
        Admin
      </h1>
      {session === undefined ? (
        <p className="text-white/50 text-sm">Checking session…</p>
      ) : session ? (
        <AdminDashboard />
      ) : (
        <LoginForm />
      )}
    </PageShell>
  );
}

/* ------------------------------------------------------------------ */
/* Login                                                               */
/* ------------------------------------------------------------------ */

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (err) setError(err.message);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-sm">
      <p className="text-white/60 text-sm mb-6">Sign in with the admin account created in Supabase.</p>
      <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
        Email
      </label>
      <input
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className={`${inputCls} mb-4`}
      />
      <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
        Password
      </label>
      <input
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={`${inputCls} mb-6`}
      />
      {error && <p className="text-red-300 text-sm mb-4">{error}</p>}
      <button type="submit" disabled={loading} className={primaryBtn} style={{ letterSpacing: '0.1em' }}>
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

function AdminDashboard() {
  const { events, loading, error, reload } = useEvents();

  return (
    <div className="flex flex-col gap-20">
      <EventsManager events={events} loading={loading} error={error} reload={reload} />
      <AchievementsManager events={events} />
      <RegistrationsManager />
      <button
        onClick={() => supabase.auth.signOut()}
        className="flex items-center gap-2 text-white/60 hover:text-white text-xs uppercase w-fit"
        style={{ letterSpacing: '0.12em' }}
      >
        <LogOut size={14} /> Sign out
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

interface EventsManagerProps {
  events: HomEvent[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

function EventsManager({ events, loading, error, reload }: EventsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [date, setDate] = useState('');
  const [existingImageUrl, setExistingImageUrl] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Local preview for a freshly chosen file.
  useEffect(() => {
    if (!file) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDetails('');
    setDate('');
    setExistingImageUrl('');
    setRemoveImage(false);
    setFile(null);
  };

  const startEdit = (ev: HomEvent) => {
    setEditingId(ev.id);
    setName(ev.name);
    setDetails(ev.details);
    setDate(ev.event_date ?? '');
    setExistingImageUrl(ev.image_url);
    setRemoveImage(false);
    setFile(null);
    setStatus(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (picked: File | null) => {
    if (!picked) {
      setFile(null);
      return;
    }
    if (!ALLOWED_TYPES.includes(picked.type)) {
      setStatus('Please choose a JPG, PNG, WebP or GIF image.');
      return;
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      setStatus('That image is over 5 MB. Please choose a smaller one.');
      return;
    }
    setStatus(null);
    setFile(picked);
    setRemoveImage(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    const oldUrl = existingImageUrl;
    let imageUrl = removeImage ? '' : existingImageUrl;
    let uploadedUrl = '';

    try {
      if (file) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { cacheControl: '3600', contentType: file.type });
        if (upErr) throw upErr;
        uploadedUrl = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
        imageUrl = uploadedUrl;
      }

      const payload = {
        name: name.trim(),
        details: details.trim(),
        image_url: imageUrl,
        event_date: date || null,
      };

      const { error: dbErr } = editingId
        ? await supabase.from('events').update(payload).eq('id', editingId)
        : await supabase.from('events').insert(payload);

      if (dbErr) {
        // Don't leave an orphaned upload behind if the row failed to save.
        if (uploadedUrl) await removeStoredImage(uploadedUrl);
        throw dbErr;
      }

      if (oldUrl && oldUrl !== imageUrl) await removeStoredImage(oldUrl);

      const wasEditing = Boolean(editingId);
      resetForm();
      reload();
      setStatus(wasEditing ? 'Event updated.' : 'Event added.');
    } catch (err) {
      setStatus(`Error: ${errMsg(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (ev: HomEvent) => {
    if (!window.confirm(`Delete “${ev.name}” and all of its achievements? This can’t be undone.`)) return;
    const { error: err } = await supabase.from('events').delete().eq('id', ev.id);
    if (err) {
      setStatus(`Error: ${errMsg(err)}`);
      return;
    }
    if (ev.image_url) await removeStoredImage(ev.image_url);
    if (editingId === ev.id) resetForm();
    reload();
    setStatus('Event deleted.');
  };

  const shownImage = previewUrl || (removeImage ? '' : existingImageUrl);

  return (
    <section>
      <p className={sectionLabel} style={{ letterSpacing: '0.2em' }}>
        Events
      </p>

      {/* existing events */}
      {loading ? (
        <p className="text-white/40 text-sm mb-8">Loading…</p>
      ) : error ? (
        <p className="text-red-300 text-sm mb-8">Couldn’t load events: {error}</p>
      ) : events.length === 0 ? (
        <p className="text-white/40 text-sm mb-8">No events yet — add the first one below.</p>
      ) : (
        <div className="flex flex-col divide-y divide-white/10 border-t border-b border-white/10 mb-10">
          {events.map((ev) => (
            <div key={ev.id} className="flex items-center gap-4 py-4">
              <div className="w-16 h-12 rounded-md overflow-hidden bg-white/10 shrink-0">
                {ev.image_url && (
                  <img src={ev.image_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-white text-sm font-semibold truncate">{ev.name}</p>
                {ev.event_date && <p className="text-white/50 text-xs">{formatEventDate(ev.event_date)}</p>}
              </div>
              <button
                onClick={() => startEdit(ev)}
                aria-label={`Edit ${ev.name}`}
                className="text-white/50 hover:text-white shrink-0"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => handleDelete(ev)}
                aria-label={`Delete ${ev.name}`}
                className="text-white/40 hover:text-red-300 shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* add / edit form */}
      <form onSubmit={handleSubmit} className="max-w-md flex flex-col gap-4">
        <p className="text-xs uppercase text-white/50" style={{ letterSpacing: '0.14em' }}>
          {editingId ? 'Edit event' : 'Add new event'}
        </p>

        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Event name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Inter-college Fest 2026"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Date (optional)
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputCls}
            style={{ colorScheme: 'dark' }}
          />
        </div>

        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Details
          </label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={4}
            placeholder="What was this event about?"
            className={`${inputCls} resize-y`}
          />
        </div>

        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Event photo
          </label>
          {shownImage && (
            <img src={shownImage} alt="Event preview" className="w-full max-h-52 object-cover rounded-lg mb-3" />
          )}
          <input
            type="file"
            accept={ALLOWED_TYPES.join(',')}
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-white/70 file:mr-4 file:rounded-full file:border-0 file:bg-white/15 file:px-4 file:py-2 file:text-xs file:uppercase file:text-white hover:file:bg-white/25"
          />
          <p className="text-white/40 text-xs mt-2">JPG, PNG, WebP or GIF, up to 5 MB.</p>
          {editingId && existingImageUrl && !file && (
            <label className="flex items-center gap-2 mt-3 text-sm text-white/70">
              <input type="checkbox" checked={removeImage} onChange={(e) => setRemoveImage(e.target.checked)} />
              Remove the current photo
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className={primaryBtn} style={{ letterSpacing: '0.1em' }}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add event'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setStatus(null);
              }}
              className={ghostBtn}
              style={{ letterSpacing: '0.1em' }}
            >
              Cancel
            </button>
          )}
        </div>
        {status && <p className="text-white/70 text-sm">{status}</p>}
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Achievements                                                        */
/* ------------------------------------------------------------------ */

function AchievementsManager({ events }: { events: HomEvent[] }) {
  const [eventId, setEventId] = useState<string>('');
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [team, setTeam] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Pick the first event automatically; recover if the selected one was deleted.
  useEffect(() => {
    if (events.length === 0) {
      setEventId('');
    } else if (!events.some((e) => e.id === eventId)) {
      setEventId(events[0].id);
    }
  }, [events, eventId]);

  const load = useCallback(async () => {
    if (!eventId) {
      setItems([]);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: true });
    if (error) setLoadError(error.message);
    else setItems((data ?? []) as Achievement[]);
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDetail('');
    setTeam('');
  };

  // Switching events cancels any half-finished edit.
  useEffect(() => {
    resetForm();
    setStatus(null);
  }, [eventId]);

  const startEdit = (a: Achievement) => {
    setEditingId(a.id);
    setTitle(a.title);
    setDetail(a.detail);
    setTeam(a.sector_slug ?? '');
    setStatus(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!eventId) return;
    setSaving(true);
    setStatus(null);

    const payload = {
      event_id: eventId,
      sector_slug: team || null,
      title: title.trim(),
      detail: detail.trim(),
    };

    const { error } = editingId
      ? await supabase.from('achievements').update(payload).eq('id', editingId)
      : await supabase.from('achievements').insert(payload);

    setSaving(false);
    if (error) {
      setStatus(`Error: ${error.message}`);
      return;
    }
    const wasEditing = Boolean(editingId);
    resetForm();
    setStatus(wasEditing ? 'Achievement updated.' : 'Achievement added.');
    load();
  };

  const handleDelete = async (a: Achievement) => {
    if (!window.confirm(`Delete the achievement “${a.title}”? This can’t be undone.`)) return;
    const { error } = await supabase.from('achievements').delete().eq('id', a.id);
    if (error) {
      setStatus(`Error: ${error.message}`);
      return;
    }
    if (editingId === a.id) resetForm();
    setStatus('Achievement deleted.');
    load();
  };

  return (
    <section>
      <p className={sectionLabel} style={{ letterSpacing: '0.2em' }}>
        Achievements
      </p>

      {events.length === 0 ? (
        <p className="text-white/40 text-sm">Add an event first, then you can record its achievements here.</p>
      ) : (
        <>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Event
          </label>
          <select
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
            className={`${inputCls} sm:w-96 mb-6`}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id} className="bg-black">
                {ev.name}
              </option>
            ))}
          </select>

          {loading ? (
            <p className="text-white/40 text-sm mb-6">Loading…</p>
          ) : loadError ? (
            <p className="text-red-300 text-sm mb-6">Couldn’t load achievements: {loadError}</p>
          ) : items.length === 0 ? (
            <p className="text-white/40 text-sm mb-6">No achievements for this event yet.</p>
          ) : (
            <div className="flex flex-col divide-y divide-white/10 border-t border-b border-white/10 mb-8">
              {items.map((a) => {
                const t = SECTORS.find((s) => s.slug === a.sector_slug);
                return (
                  <div key={a.id} className="flex items-start gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-white text-sm font-semibold">{a.title}</p>
                      {a.detail && <p className="text-white/60 text-sm">{a.detail}</p>}
                      {t && <p className="text-white/40 text-xs mt-1">Team: {t.fullName}</p>}
                    </div>
                    <button
                      onClick={() => startEdit(a)}
                      aria-label={`Edit ${a.title}`}
                      className="text-white/50 hover:text-white shrink-0"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(a)}
                      aria-label={`Delete ${a.title}`}
                      className="text-white/40 hover:text-red-300 shrink-0"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <form onSubmit={handleSubmit} className="max-w-md flex flex-col gap-4">
            <p className="text-xs uppercase text-white/50" style={{ letterSpacing: '0.14em' }}>
              {editingId ? 'Edit achievement' : 'Add achievement'}
            </p>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Title, e.g. 1st place — Group Dance"
              className={inputCls}
            />
            <textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              rows={3}
              placeholder="Short description (optional)"
              className={`${inputCls} resize-y`}
            />
            <div>
              <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
                Team (optional — also shows it on that team’s page)
              </label>
              <select value={team} onChange={(e) => setTeam(e.target.value)} className={inputCls}>
                <option value="" className="bg-black">
                  No specific team
                </option>
                {SECTORS.map((s) => (
                  <option key={s.slug} value={s.slug} className="bg-black">
                    {s.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={saving} className={primaryBtn} style={{ letterSpacing: '0.1em' }}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add achievement'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setStatus(null);
                  }}
                  className={ghostBtn}
                  style={{ letterSpacing: '0.1em' }}
                >
                  Cancel
                </button>
              )}
            </div>
            {status && <p className="text-white/70 text-sm">{status}</p>}
          </form>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Registration buttons (shown on /registrations)                      */
/* ------------------------------------------------------------------ */

function isHttpUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function RegistrationsManager() {
  const { links, loading, error, reload } = useRegistrationLinks();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [order, setOrder] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setUrl('');
    setOrder('');
  };

  const startEdit = (l: RegistrationLink) => {
    setEditingId(l.id);
    setLabel(l.label);
    setUrl(l.url);
    setOrder(String(l.sort_order));
    setStatus(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!isHttpUrl(cleanUrl)) {
      setStatus('Please paste a full link starting with https:// (e.g. your Google Form link).');
      return;
    }

    setSaving(true);
    setStatus(null);

    const nextOrder = links.length ? Math.max(...links.map((l) => l.sort_order)) + 1 : 1;
    const parsed = parseInt(order, 10);
    const payload = {
      label: label.trim(),
      url: cleanUrl,
      sort_order: Number.isFinite(parsed) ? parsed : nextOrder,
    };

    const { error: err } = editingId
      ? await supabase.from('registration_links').update(payload).eq('id', editingId)
      : await supabase.from('registration_links').insert(payload);

    setSaving(false);
    if (err) {
      setStatus(`Error: ${err.message}`);
      return;
    }
    const wasEditing = Boolean(editingId);
    resetForm();
    reload();
    setStatus(wasEditing ? 'Button updated.' : 'Button added.');
  };

  const handleDelete = async (l: RegistrationLink) => {
    if (!window.confirm(`Delete the button “${l.label}”? This can’t be undone.`)) return;
    const { error: err } = await supabase.from('registration_links').delete().eq('id', l.id);
    if (err) {
      setStatus(`Error: ${err.message}`);
      return;
    }
    if (editingId === l.id) resetForm();
    reload();
    setStatus('Button deleted.');
  };

  return (
    <section>
      <p className={sectionLabel} style={{ letterSpacing: '0.2em' }}>
        Registration buttons
      </p>
      <p className="text-white/50 text-sm mb-6 max-w-md">
        These are the buttons on the Registrations page. Each one opens the Google Form link you paste here.
      </p>

      {loading ? (
        <p className="text-white/40 text-sm mb-6">Loading…</p>
      ) : error ? (
        <p className="text-red-300 text-sm mb-6">Couldn’t load registration buttons: {error}</p>
      ) : links.length === 0 ? (
        <p className="text-white/40 text-sm mb-6">No buttons yet — add the first one below.</p>
      ) : (
        <div className="flex flex-col divide-y divide-white/10 border-t border-b border-white/10 mb-8">
          {links.map((l) => (
            <div key={l.id} className="flex items-center gap-4 py-4">
              <span className="text-white/40 text-xs w-6 shrink-0 text-center">{l.sort_order}</span>
              <div className="min-w-0 flex-1">
                <p className="text-white text-sm font-semibold truncate">{l.label}</p>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/50 hover:text-white text-xs truncate block underline underline-offset-2"
                >
                  {l.url}
                </a>
              </div>
              <button
                onClick={() => startEdit(l)}
                aria-label={`Edit ${l.label}`}
                className="text-white/50 hover:text-white shrink-0"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => handleDelete(l)}
                aria-label={`Delete ${l.label}`}
                className="text-white/40 hover:text-red-300 shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-md flex flex-col gap-4">
        <p className="text-xs uppercase text-white/50" style={{ letterSpacing: '0.14em' }}>
          {editingId ? 'Edit button' : 'Add button'}
        </p>
        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Button text
          </label>
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            required
            placeholder="e.g. Malhaar auditions"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Google Form link
          </label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
            placeholder="https://forms.gle/..."
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls} style={{ letterSpacing: '0.14em' }}>
            Order (optional — 1 shows first)
          </label>
          <input
            type="number"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            placeholder="leave blank to add at the end"
            className={inputCls}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className={primaryBtn} style={{ letterSpacing: '0.1em' }}>
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add button'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setStatus(null);
              }}
              className={ghostBtn}
              style={{ letterSpacing: '0.1em' }}
            >
              Cancel
            </button>
          )}
        </div>
        {status && <p className="text-white/70 text-sm">{status}</p>}
      </form>
    </section>
  );
}
