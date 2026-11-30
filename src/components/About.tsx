import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageShell from './PageShell';
import { SECTORS } from '../data/sectors';
import { OUR_LEGACY, OUR_TEAMS_HEADING, WHO_ARE_WE } from '../data/content';

const labelStyle = { letterSpacing: '0.2em' } as const;

export default function About() {
  return (
    <PageShell theme="about" maxWidth="max-w-5xl">
      {/* Who are we */}
      <section className="mb-20 sm:mb-28">
        <p className="uppercase text-fg text-xs mb-3" style={labelStyle}>
          About the club
        </p>
        <h1
          className="uppercase leading-[0.95] mb-8"
          style={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(40px, 9vw, 110px)',
            letterSpacing: '-0.02em',
          }}
        >
          {WHO_ARE_WE.heading}
        </h1>

        <div className="mb-8">
          {WHO_ARE_WE.chant.map((line) => (
            <p
              key={line}
              className="uppercase text-fg"
              style={{
                fontFamily: 'Anton, sans-serif',
                fontSize: 'clamp(20px, 3.4vw, 36px)',
                lineHeight: 1.25,
                letterSpacing: '0.01em',
              }}
            >
              {line}
            </p>
          ))}
        </div>

        <p className="text-fg text-base sm:text-lg leading-relaxed max-w-2xl">{WHO_ARE_WE.body}</p>
      </section>

      {/* Our legacy */}
      <section className="mb-20 sm:mb-28">
        <p className="uppercase text-fg text-xs mb-3" style={labelStyle}>
          The story
        </p>
        <h2
          className="uppercase leading-[0.95] mb-8"
          style={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(32px, 6vw, 72px)',
            letterSpacing: '-0.02em',
          }}
        >
          {OUR_LEGACY.heading}
        </h2>
        <div className="flex flex-col gap-5 max-w-2xl">
          {OUR_LEGACY.paragraphs.map((p) => (
            <p key={p} className="text-fg text-base sm:text-lg leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* Our teams */}
      <section>
        <p className="uppercase text-fg text-xs mb-3" style={labelStyle}>
          The four wings
        </p>
        <h2
          className="uppercase leading-[0.95] mb-10"
          style={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(32px, 6vw, 72px)',
            letterSpacing: '-0.02em',
          }}
        >
          {OUR_TEAMS_HEADING}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {SECTORS.map((s) => (
            <Link
              key={s.slug}
              to={`/sector/${s.slug}`}
              className="group rounded-2xl border border-fg/40 bg-black/25 p-6 sm:p-7 flex flex-col transition-colors hover:bg-black/35 hover:border-fg/70"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-4">
                  <img
                    src={s.src}
                    alt=""
                    draggable={false}
                    className="shrink-0 rounded-full"
                    style={{ width: 56, height: 56, objectFit: 'contain' }}
                  />
                  <h3
                    className="uppercase"
                    style={{
                      fontFamily: 'Anton, sans-serif',
                      fontSize: 26,
                      lineHeight: 1.1,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {s.fullName}
                  </h3>
                </div>
                <ArrowUpRight
                  size={22}
                  className="shrink-0 text-fg/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
                />
              </div>

              {s.description.map((p) => (
                <p key={p} className="text-fg text-base leading-relaxed mb-4">
                  {p}
                </p>
              ))}

              {s.subTeams.length > 0 && (
                <div className="mt-auto pt-2">
                  <p className="uppercase text-fg text-[11px] mb-2" style={{ letterSpacing: '0.16em' }}>
                    Sub-teams
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {s.subTeams.map((t) => (
                      <span
                        key={t.name}
                        className="rounded-full border border-fg/60 px-3 py-1 text-sm text-fg"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
