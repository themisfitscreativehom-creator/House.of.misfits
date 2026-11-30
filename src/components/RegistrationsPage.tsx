import { ArrowUpRight } from 'lucide-react';
import PageShell from './PageShell';
import { useRegistrationLinks } from '../lib/hooks';

/** Only ever open normal web links (never javascript: etc.). */
function isSafeUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export default function RegistrationsPage() {
  const { links, loading, error } = useRegistrationLinks();
  const visible = links.filter((l) => isSafeUrl(l.url));

  return (
    <PageShell theme="registrations" backTo="/" backLabel="Back" maxWidth="max-w-3xl">
      <p className="uppercase text-fg text-xs mb-3" style={{ letterSpacing: '0.2em' }}>
        Join the Misfits
      </p>
      <h1
        className="uppercase leading-[0.95] mb-4"
        style={{
          fontFamily: 'Anton, sans-serif',
          fontSize: 'clamp(40px, 9vw, 110px)',
          letterSpacing: '-0.02em',
        }}
      >
        Registrations
      </h1>
      <p className="text-fg text-base sm:text-lg max-w-xl mb-12">
        Pick a form below to sign up. It opens in a new tab.
      </p>

      {loading ? (
        <p className="text-fg text-sm">Loading…</p>
      ) : error ? (
        <p className="text-red-200 text-sm">Couldn’t load registrations: {error}</p>
      ) : visible.length === 0 ? (
        <p className="text-fg text-base">No registrations are open right now. Check back soon!</p>
      ) : (
        <div className="flex flex-col gap-4 max-w-xl">
          {visible.map((l) => (
            <a
              key={l.id}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-4 rounded-2xl px-6 py-5 transition-transform duration-200 hover:-translate-y-0.5"
              style={{ backgroundColor: '#ffffff', color: '#1b2a4e', boxShadow: '0 6px 0 rgba(0,0,0,0.3)' }}
            >
              <span
                className="uppercase"
                style={{ fontFamily: 'Anton, sans-serif', fontSize: 'clamp(20px, 2.4vw, 28px)', letterSpacing: '0.01em' }}
              >
                {l.label}
              </span>
              <ArrowUpRight
                size={26}
                strokeWidth={2.25}
                className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          ))}
        </div>
      )}
    </PageShell>
  );
}
