import { Link } from 'react-router-dom';
import landingBg from '../assets/backgrounds/landing-bg.webp';

const buttonBase =
  'inline-flex items-center justify-center uppercase rounded-full px-10 py-3.5 sm:px-12 sm:py-4 transition-transform duration-200 hover:scale-105 hover:rotate-0';

/**
 * Front door of the site (design 4). The title "We are the House of Misfits" is part of
 * the artwork, so it's repeated here as screen-reader-only text.
 * Laptop: artwork fills the screen. Phone: artwork shown whole, buttons stacked below (phone design comes later).
 */
export default function Landing() {
  return (
    <main
      className="font-body relative w-full overflow-hidden"
      style={{ height: '100vh', minHeight: 560, backgroundColor: '#24052a' }}
    >
      <div
        aria-hidden="true"
        className="landing-art absolute inset-0 bg-no-repeat"
        style={{ backgroundImage: `url(${landingBg})` }}
      />

      <h1 className="sr-only">We are the House of Misfits</h1>

      <nav
        aria-label="Start"
        className="absolute inset-x-0 bottom-[8%] sm:bottom-[6%] flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 px-6"
      >
        <Link
          to="/home"
          className={`${buttonBase} -rotate-2`}
          style={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(24px, 2.6vw, 38px)',
            letterSpacing: '0.02em',
            backgroundColor: '#d9cfee',
            color: '#2a1146',
            boxShadow: '0 6px 0 rgba(0,0,0,0.4)',
          }}
        >
          Lesgo
        </Link>

        <Link
          to="/registrations"
          className={`${buttonBase} rotate-1`}
          style={{
            fontFamily: 'Anton, sans-serif',
            fontSize: 'clamp(24px, 2.6vw, 38px)',
            letterSpacing: '0.02em',
            backgroundColor: 'rgba(36, 5, 42, 0.78)',
            color: '#d9cfee',
            border: '3px solid #d9cfee',
            boxShadow: '0 6px 0 rgba(0,0,0,0.4)',
          }}
        >
          Registrations
        </Link>
      </nav>
    </main>
  );
}
