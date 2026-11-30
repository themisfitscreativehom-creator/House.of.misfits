import { Link, Navigate, useParams } from 'react-router-dom';
import PageShell from './PageShell';
import { SECTORS } from '../data/sectors';
import { useSectorAchievements } from '../lib/hooks';

const labelStyle = { letterSpacing: '0.2em' } as const;

export default function SectorPage() {
  const { slug } = useParams<{ slug: string }>();
  const sector = SECTORS.find((s) => s.slug === slug);
  const { achievements, loading, error } = useSectorAchievements(sector?.slug);

  if (!sector) {
    return <Navigate to="/home" replace />;
  }

  return (
    <PageShell theme="cohort" maxWidth="max-w-4xl" topBand={sector.bg}>
      {/* kicker with the team's accent colour as a small bar (text itself stays dark for contrast) */}
      <div className="flex items-center gap-3 mb-3">
        <span className="inline-block h-1.5 w-10 rounded-full" style={{ backgroundColor: sector.panel }} />
        <p className="uppercase text-fg/80 text-xs" style={labelStyle}>
          HOM team
        </p>
      </div>
      <h1
        className="uppercase leading-[0.95] mb-8"
        style={{
          fontFamily: 'Anton, sans-serif',
          fontSize: 'clamp(40px, 9vw, 110px)',
          letterSpacing: '-0.02em',
        }}
      >
        {sector.fullName}
      </h1>

      {/* logo — team name sits faintly behind, logo centred on top */}
      <div
        className="relative rounded-2xl border-2 border-fg/15 bg-fg/5 sm:bg-white/50 flex items-center justify-center mb-16 overflow-hidden"
        style={{ height: 260 }}
      >
        <span
          className="absolute inset-0 flex items-center justify-center uppercase text-center px-4 pointer-events-none select-none text-fg opacity-20"
          style={{
            fontFamily: 'Anton, sans-serif',
            letterSpacing: '-0.01em',
            lineHeight: 1,
            fontSize: 'clamp(56px, 13vw, 170px)',
          }}
        >
          {sector.name}
        </span>
        <img
          src={sector.src}
          alt={`${sector.name} logo`}
          draggable={false}
          style={{ position: 'relative', zIndex: 2, height: '86%', width: 'auto', objectFit: 'contain' }}
        />
      </div>

      {/* about this team */}
      <section className="mb-16">
        <p className="uppercase text-fg/70 text-xs mb-4" style={labelStyle}>
          About this team
        </p>
        <div className="flex flex-col gap-4 max-w-2xl">
          {sector.description.map((p) => (
            <p key={p} className="text-fg text-base sm:text-lg leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* sub-teams */}
      {sector.subTeams.length > 0 && (
        <section className="mb-16">
          <p className="uppercase text-fg/70 text-xs mb-4" style={labelStyle}>
            Sub-teams
          </p>
          <div className="flex flex-col gap-4 max-w-2xl">
            {sector.subTeams
              .filter((t) => t.description)
              .map((t) => (
                <div
                  key={t.name}
                  className="rounded-2xl border border-fg/15 bg-fg/10 sm:bg-white/70 p-5"
                  style={{ borderLeft: `6px solid ${sector.panel}` }}
                >
                  <h3
                    className="uppercase mb-2"
                    style={{ fontFamily: 'Anton, sans-serif', fontSize: 22, letterSpacing: '-0.01em' }}
                  >
                    {t.name}
                  </h3>
                  <p className="text-fg/90 text-base leading-relaxed">{t.description}</p>
                </div>
              ))}
            {sector.subTeams.some((t) => !t.description) && (
              <div className="flex flex-wrap gap-2">
                {sector.subTeams
                  .filter((t) => !t.description)
                  .map((t) => (
                    <span
                      key={t.name}
                      className="rounded-full border border-fg/30 bg-fg/10 sm:bg-white/70 px-4 py-1.5 text-sm text-fg"
                    >
                      {t.name}
                    </span>
                  ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* achievements tagged to this team */}
      <section className="mb-8">
        <p className="uppercase text-fg/70 text-xs mb-4" style={labelStyle}>
          Achievements
        </p>

        {loading ? (
          <p className="text-fg/70 text-sm">Loading…</p>
        ) : error ? (
          <p className="text-red-300 sm:text-red-700 text-sm">Couldn’t load achievements: {error}</p>
        ) : achievements.length === 0 ? (
          <p className="text-fg/70 text-sm">No achievements added for this team yet.</p>
        ) : (
          <div className="flex flex-col divide-y divide-fg/15 border-t border-b border-fg/15">
            {achievements.map((a) => (
              <div key={a.id} className="py-5">
                <p className="text-fg text-base sm:text-lg font-semibold">{a.title}</p>
                {a.detail && <p className="text-fg/85 text-sm mt-1">{a.detail}</p>}
                {a.events && (
                  <Link
                    to={`/events/${a.events.id}`}
                    className="inline-block mt-2 text-xs uppercase text-fg/80 hover:text-fg underline underline-offset-4"
                    style={{ letterSpacing: '0.12em' }}
                  >
                    {a.events.name}
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
