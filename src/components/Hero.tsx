import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SECTORS } from '../data/sectors';
import homLogo from '../assets/logos/hom-logo.webp';

type Role = 'center' | 'left' | 'right' | 'back';

/** Bottom-right links on the home page, top to bottom. */
const NAV_LINKS = [
  { label: 'Events', to: '/events' },
  { label: 'About us', to: '/about' },
];

export default function Hero() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  // Refs mirror the animating lock so fast-firing touch/wheel events (which can
  // fire several times before a state update re-renders) always see the latest value.
  const isAnimatingRef = useRef(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const wheelCooldown = useRef(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const step = (dir: 'next' | 'prev') => {
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;
    setActiveIndex((prev) => (dir === 'next' ? (prev + 1) % 4 : (prev + 3) % 4));
    window.setTimeout(() => {
      isAnimatingRef.current = false;
    }, 650);
  };

  // --- Touch swipe (phone / touchscreen) ---
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    // Ignore mostly-vertical swipes and small accidental taps.
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    step(dx < 0 ? 'next' : 'prev');
  };

  // --- Trackpad swipe (laptop two-finger horizontal scroll) ---
  const handleWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; // vertical scroll, ignore
    if (Math.abs(e.deltaX) < 20) return;
    if (wheelCooldown.current) return;
    wheelCooldown.current = true;
    step(e.deltaX > 0 ? 'next' : 'prev');
    window.setTimeout(() => {
      wheelCooldown.current = false;
    }, 700);
  };

  const handleCardClick = (i: number, role: Role) => {
    if (role === 'center') {
      navigate(`/sector/${SECTORS[i].slug}`);
    } else if (role === 'left') {
      step('prev');
    } else if (role === 'right') {
      step('next');
    }
    // 'back' cards sit hidden behind center and aren't clickable.
  };

  const center = activeIndex;
  const left = (activeIndex + 3) % 4;
  const right = (activeIndex + 1) % 4;
  const back = (activeIndex + 2) % 4;

  const roleOf = (i: number): Role =>
    i === center ? 'center' : i === left ? 'left' : i === right ? 'right' : 'back';

  const cardStyle = (role: Role): React.CSSProperties => {
    const base: React.CSSProperties = {
      position: 'absolute',
      // phone keeps the original tall card; laptop uses a square card for the round logos
      aspectRatio: isMobile ? '0.6 / 1' : '1 / 1',
      transition:
        'transform 650ms cubic-bezier(0.4,0,0.2,1), filter 650ms cubic-bezier(0.4,0,0.2,1), opacity 650ms cubic-bezier(0.4,0,0.2,1), left 650ms cubic-bezier(0.4,0,0.2,1)',
      willChange: 'transform, filter, opacity',
    };

    switch (role) {
      case 'center':
        return {
          ...base,
          left: '50%',
          bottom: isMobile ? '22%' : '5%',
          height: isMobile ? '60%' : '54%',
          transform: `translateX(-50%) scale(${isMobile ? 1.25 : 1})`,
          filter: 'blur(0px)',
          opacity: 1,
          zIndex: 20,
        };
      case 'left':
        return {
          ...base,
          left: isMobile ? '20%' : '25%',
          bottom: isMobile ? '32%' : '36%',
          height: isMobile ? '16%' : '28%',
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
        };
      case 'right':
        return {
          ...base,
          left: isMobile ? '80%' : '75%',
          bottom: isMobile ? '32%' : '36%',
          height: isMobile ? '16%' : '28%',
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
        };
      case 'back':
      default:
        return {
          ...base,
          left: '50%',
          bottom: isMobile ? '32%' : '12%',
          height: isMobile ? '13%' : '22%',
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(4px)',
          opacity: 1,
          zIndex: 5,
        };
    }
  };

  const activeSector = SECTORS[activeIndex];

  return (
    <div
      style={{
        backgroundColor: activeSector.bg,
        transition: 'background-color 650ms cubic-bezier(0.4,0,0.2,1)',
      }}
      className="font-body relative w-full overflow-hidden"
    >
      <div
        className="relative w-full overflow-hidden touch-pan-y"
        style={{ height: '100vh' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        {/* grain overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 50,
            opacity: 0.4,
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.08 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat',
          }}
        />

        {/* giant ghost text — active sector name */}
        <div
          className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none px-4"
          style={{ zIndex: 2, top: '18%' }}
        >
          <span
            style={{
              fontFamily: 'Anton, sans-serif',
              fontSize: 'clamp(56px, 15vw, 300px)',
              fontWeight: 900,
              color: '#fff',
              opacity: 1,
              lineHeight: 1,
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
              textAlign: 'center',
            }}
          >
            {activeSector.name}
          </span>
        </div>

        {/* club logo / brand mark — clickable, goes to About */}
        <button
          onClick={() => navigate('/about')}
          aria-label="Enter HOM — House of Misfits"
          className="absolute top-6 left-4 sm:left-8 group"
          style={{ zIndex: 60 }}
        >
          <img
            src={homLogo}
            alt="HOM — House of Misfits"
            className="transition-transform duration-200 group-hover:scale-105"
            style={{ height: isMobile ? 46 : 112, width: 'auto', display: 'block' }}
          />
        </button>

        {/* carousel */}
        <div className="absolute inset-0" style={{ zIndex: 3 }}>
          {SECTORS.map((sector, i) => {
            const role = roleOf(i);
            const style = cardStyle(role);
            const clickable = role === 'center' || role === 'left' || role === 'right';
            return (
              <div
                key={sector.name}
                style={{ ...style, cursor: clickable ? 'pointer' : 'default' }}
                onClick={() => handleCardClick(i, role)}
                role={clickable ? 'button' : undefined}
                aria-label={
                  role === 'center'
                    ? `Open ${sector.name} page`
                    : role === 'left' || role === 'right'
                    ? `Bring ${sector.name} to center`
                    : undefined
                }
              >
                {sector.src ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <span
                      className="absolute inset-0 flex items-center justify-center uppercase text-center px-1 pointer-events-none select-none"
                      style={{
                        fontFamily: 'Anton, sans-serif',
                        color: '#fff',
                        opacity: 0.35,
                        letterSpacing: '-0.01em',
                        lineHeight: 1,
                        fontSize: role === 'center' ? 'clamp(20px, 5vw, 40px)' : 'clamp(10px, 2vw, 16px)',
                        zIndex: 1,
                      }}
                    >
                      {sector.name}
                    </span>
                    <img
                      src={sector.src}
                      alt={sector.name}
                      draggable={false}
                      style={{
                        position: 'relative',
                        zIndex: 2,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        objectPosition: 'center center',
                      }}
                    />
                  </div>
                ) : (
                  <div
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-white/40 text-center px-3"
                    style={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: `${sector.panel}cc`,
                    }}
                  >
                    <span
                      className="uppercase text-white/60"
                      style={{ fontSize: role === 'center' ? 10 : 8, letterSpacing: '0.14em' }}
                    >
                      Sector logo
                    </span>
                    <span
                      className="uppercase text-white mt-1"
                      style={{
                        fontFamily: 'Anton, sans-serif',
                        fontSize: role === 'center' ? 15 : 10,
                        lineHeight: 1.1,
                        letterSpacing: '-0.01em',
                      }}
                    >
                      {sector.name}
                    </span>
                    {role === 'center' && (
                      <span
                        className="uppercase text-white/50 mt-2"
                        style={{ fontSize: 8, letterSpacing: '0.12em' }}
                      >
                        Tap to open →
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* bottom-left copy + nav */}
        <div
          className="absolute bottom-6 left-4 sm:bottom-20 sm:left-24"
          style={{ zIndex: 60, maxWidth: 320 }}
        >
          <p
            className="uppercase mb-2 sm:mb-3 text-base sm:text-[26px] text-white"
            style={{ fontFamily: 'Anton, sans-serif', opacity: 0.98, letterSpacing: '0.02em', lineHeight: 1.1 }}
          >
            House of Misfits
          </p>
          <p
            className="hidden sm:block text-xs sm:text-base text-white mb-2"
            style={{ opacity: 1, lineHeight: 1.5, textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}
          >
            Four sectors, one house — Malhaar, Prahaar, MnD (Media &amp; Documentation)
            and FDL. Where misfits find where they fit.
          </p>
          <p
            className="text-[11px] sm:text-sm text-white uppercase"
            style={{ opacity: 0.95, letterSpacing: '0.14em', textShadow: '0 1px 3px rgba(0,0,0,0.35)' }}
          >
            {activeSector.name} — {String(activeIndex + 1).padStart(2, '0')}/04
          </p>
        </div>

        {/* edge nav arrows — click, or swipe/trackpad-scroll the whole screen */}
        <button
          onClick={() => step('prev')}
          aria-label="Previous sector"
          className="flex items-center justify-center rounded-full border-2 border-white text-white w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 transition-all duration-150 hover:scale-[1.08] hover:bg-white/10"
          style={{
            position: 'absolute',
            left: isMobile ? 10 : 20,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 60,
          }}
        >
          <ArrowLeft size={isMobile ? 20 : 26} strokeWidth={2.25} />
        </button>
        <button
          onClick={() => step('next')}
          aria-label="Next sector"
          className="flex items-center justify-center rounded-full border-2 border-white text-white w-11 h-11 sm:w-14 sm:h-14 lg:w-16 lg:h-16 transition-all duration-150 hover:scale-[1.08] hover:bg-white/10"
          style={{
            position: 'absolute',
            right: isMobile ? 10 : 20,
            top: '50%',
            transform: 'translateY(-50%)',
            zIndex: 60,
          }}
        >
          <ArrowRight size={isMobile ? 20 : 26} strokeWidth={2.25} />
        </button>

        {/* bottom-right links — add more entries to NAV_LINKS to grow this stack */}
        <nav
          aria-label="Site sections"
          className="absolute bottom-6 right-4 sm:bottom-20 sm:right-10 flex flex-col items-end gap-2 sm:gap-3"
          style={{ zIndex: 60 }}
        >
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="flex items-center gap-2 text-white group">
              <span
                className="uppercase transition-opacity duration-200 group-hover:opacity-100"
                style={{
                  fontFamily: 'Anton, sans-serif',
                  fontSize: 'clamp(18px, 3.2vw, 44px)',
                  fontWeight: 400,
                  opacity: 0.95,
                  letterSpacing: '-0.02em',
                  lineHeight: 1,
                }}
              >
                {link.label}
              </span>
              <ArrowUpRight className="w-5 h-5 sm:w-8 sm:h-8" strokeWidth={2.25} />
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
