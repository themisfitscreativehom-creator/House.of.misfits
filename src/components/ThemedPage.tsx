import type { ReactNode } from 'react';
import eventsBg from '../assets/backgrounds/events-bg.webp';
import cohortBg from '../assets/backgrounds/cohort-bg.webp';
import aboutBg from '../assets/backgrounds/about-bg.webp';
import registrationsBg from '../assets/backgrounds/registrations-bg.webp';

export type PageTheme = 'events' | 'cohort' | 'about' | 'registrations' | 'plain';

const BACKGROUNDS: Record<PageTheme, string | null> = {
  events: eventsBg, // 5.png — dark marble, white text
  cohort: cohortBg, // 6.png — cream graph paper, dark text
  about: aboutBg, //   7.png — red fabric, white text
  registrations: registrationsBg, // 8.png — blue paper, white text
  plain: null,
};

/** Extra darkening on top of a background, so small text stays readable. */
const SCRIM: Partial<Record<PageTheme, string>> = {
  about: 'rgba(0, 0, 0, 0.15)',
  // darker on the left where the text sits (the pale jade brush runs under it), clear on the right
  events: 'linear-gradient(90deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 80%)',
};

interface ThemedPageProps {
  theme: PageTheme;
  children: ReactNode;
}

/**
 * Full-page wrapper. On laptop-size screens (640px+) it shows the designed
 * background image and flips the text colour (`text-fg`) to suit it.
 * On phones it stays the original dark page — phone designs come later.
 */
export default function ThemedPage({ theme, children }: ThemedPageProps) {
  const bg = BACKGROUNDS[theme];
  const scrim = SCRIM[theme];

  return (
    <div
      className={`themed themed-${theme} ${
        theme === 'plain' ? 'font-plain' : 'font-body'
      } relative isolate min-h-screen w-full overflow-x-hidden`}
    >
      {bg && (
        <div
          aria-hidden="true"
          className="hidden sm:block fixed inset-0 -z-10 bg-cover bg-center"
          style={{ backgroundImage: `url(${bg})` }}
        >
          {scrim && <div className="absolute inset-0" style={{ background: scrim }} />}
        </div>
      )}
      {children}
    </div>
  );
}
