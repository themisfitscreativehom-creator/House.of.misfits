import { Link } from 'react-router-dom';
import PageShell from './PageShell';
import { useEvents } from '../lib/hooks';
import { formatEventDate } from '../lib/format';

export default function EventsPage() {
  const { events, loading, error } = useEvents();

  return (
    <PageShell theme="events">
      <p className="uppercase text-fg/70 text-xs mb-3" style={{ letterSpacing: '0.2em' }}>
        Gallery
      </p>
      <h1
        className="uppercase leading-[0.95] mb-4"
        style={{
          fontFamily: 'Anton, sans-serif',
          fontSize: 'clamp(40px, 9vw, 110px)',
          letterSpacing: '-0.02em',
        }}
      >
        Events
      </h1>
      <p className="text-fg/90 text-base sm:text-lg max-w-xl mb-12">
        Pick an event to see what the Misfits achieved there.
      </p>

      {loading ? (
        <p className="text-fg/70 text-sm">Loading events…</p>
      ) : error ? (
        <p className="text-red-300 text-sm">Couldn’t load events: {error}</p>
      ) : events.length === 0 ? (
        <p className="text-fg/70 text-sm">No events have been added yet. Check back soon!</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((ev) => (
            <Link
              key={ev.id}
              to={`/events/${ev.id}`}
              className="group rounded-2xl overflow-hidden border border-fg/20 bg-black/50 sm:backdrop-blur-sm flex flex-col transition-all duration-200 hover:border-fg/50 hover:-translate-y-0.5"
            >
              <div className="relative w-full overflow-hidden bg-fg/10" style={{ aspectRatio: '4 / 3' }}>
                {ev.image_url ? (
                  <img
                    src={ev.image_url}
                    alt={ev.name}
                    loading="lazy"
                    draggable={false}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-fg/30 uppercase"
                    style={{ fontFamily: 'Anton, sans-serif', fontSize: 40 }}
                  >
                    HOM
                  </div>
                )}
              </div>
              <div className="p-5 flex flex-col gap-2">
                {ev.event_date && (
                  <p className="text-fg/70 text-xs uppercase" style={{ letterSpacing: '0.14em' }}>
                    {formatEventDate(ev.event_date)}
                  </p>
                )}
                <h2
                  className="uppercase"
                  style={{ fontFamily: 'Anton, sans-serif', fontSize: 24, lineHeight: 1.1, letterSpacing: '-0.01em' }}
                >
                  {ev.name}
                </h2>
                {ev.details && (
                  <p
                    className="text-fg/85 text-sm leading-relaxed"
                    style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {ev.details}
                  </p>
                )}
                <span
                  className="mt-2 text-xs uppercase text-fg/80 group-hover:text-fg transition-colors"
                  style={{ letterSpacing: '0.14em' }}
                >
                  View achievements →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
