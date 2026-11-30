import { Link, useParams } from 'react-router-dom';
import PageShell from './PageShell';
import NotFound from './NotFound';
import { SECTORS } from '../data/sectors';
import { useEvent } from '../lib/hooks';
import { formatEventDate } from '../lib/format';

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { event, achievements, loading, error, notFound } = useEvent(id);

  if (notFound) return <NotFound />;

  return (
    <PageShell theme="events" backTo="/events" backLabel="All events" maxWidth="max-w-4xl">
      {loading ? (
        <p className="text-fg/70 text-sm">Loading…</p>
      ) : error ? (
        <p className="text-red-300 text-sm">Couldn’t load this event: {error}</p>
      ) : event ? (
        <>
          {event.event_date && (
            <p className="uppercase text-fg/70 text-xs mb-3" style={{ letterSpacing: '0.2em' }}>
              {formatEventDate(event.event_date)}
            </p>
          )}
          <h1
            className="uppercase leading-[0.95] mb-8"
            style={{
              fontFamily: 'Anton, sans-serif',
              fontSize: 'clamp(36px, 8vw, 96px)',
              letterSpacing: '-0.02em',
            }}
          >
            {event.name}
          </h1>

          {event.image_url && (
            <div className="rounded-2xl overflow-hidden border border-fg/20 mb-10 bg-black/40">
              <img
                src={event.image_url}
                alt={event.name}
                draggable={false}
                className="w-full h-auto object-cover"
                style={{ maxHeight: 520 }}
              />
            </div>
          )}

          {event.details && (
            <p className="text-fg/90 text-base sm:text-lg leading-relaxed max-w-2xl mb-14 whitespace-pre-line">
              {event.details}
            </p>
          )}

          <section className="rounded-2xl border border-fg/20 bg-black/50 sm:backdrop-blur-sm p-6 sm:p-8">
            <p className="uppercase text-fg/70 text-xs mb-4" style={{ letterSpacing: '0.2em' }}>
              Achievements
            </p>
            {achievements.length === 0 ? (
              <p className="text-fg/70 text-sm">No achievements have been recorded for this event yet.</p>
            ) : (
              <div className="flex flex-col divide-y divide-fg/15 border-t border-b border-fg/15">
                {achievements.map((a) => {
                  const team = SECTORS.find((s) => s.slug === a.sector_slug);
                  return (
                    <div key={a.id} className="py-5 flex flex-col gap-1">
                      <p className="text-fg text-base sm:text-lg font-semibold">{a.title}</p>
                      {a.detail && <p className="text-fg/85 text-sm leading-relaxed">{a.detail}</p>}
                      {team && (
                        <Link
                          to={`/sector/${team.slug}`}
                          className="mt-2 w-fit rounded-full border px-3 py-1 text-xs text-white hover:brightness-125"
                          style={{ borderColor: team.panel, backgroundColor: `${team.panel}66` }}
                        >
                          {team.fullName}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : null}
    </PageShell>
  );
}
