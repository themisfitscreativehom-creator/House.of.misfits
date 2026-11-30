import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ThemedPage from './ThemedPage';
import type { PageTheme } from './ThemedPage';
import homLogo from '../assets/logos/hom-logo.webp';

interface PageShellProps {
  children: ReactNode;
  theme?: PageTheme;
  backTo?: string;
  backLabel?: string;
  maxWidth?: string;
  /** Optional thin colour band across the very top (used by the team pages). */
  topBand?: string;
  /** Show the club logo top-right. Off by default on pages whose artwork fills that corner. */
  showLogo?: boolean;
}

/** Themed page + back link + club logo. Shared by every inner page. */
export default function PageShell({
  children,
  theme = 'plain',
  backTo = '/home',
  backLabel = 'Back home',
  maxWidth = 'max-w-6xl',
  topBand,
  showLogo = theme === 'about' || theme === 'plain',
}: PageShellProps) {
  return (
    <ThemedPage theme={theme}>
      {topBand && <div style={{ backgroundColor: topBand, height: 6, width: '100%' }} />}
      <div className={`${maxWidth} mx-auto px-6 sm:px-10 py-10 sm:py-14`}>
        <div className="flex items-center justify-between mb-12 sm:mb-16">
          <Link
            to={backTo}
            className="flex items-center gap-2 text-fg/90 hover:text-fg transition-colors duration-150 w-fit"
          >
            <ArrowLeft size={18} strokeWidth={2.25} />
            <span className="text-xs uppercase" style={{ letterSpacing: '0.16em' }}>
              {backLabel}
            </span>
          </Link>

          {/* club logo — laptop and up only (phone design comes later) */}
          {showLogo && (
            <Link to="/home" aria-label="House of Misfits — home" className="hidden sm:block">
              <img src={homLogo} alt="House of Misfits" draggable={false} style={{ height: 64, width: 'auto' }} />
            </Link>
          )}
        </div>
        {children}
      </div>
    </ThemedPage>
  );
}
