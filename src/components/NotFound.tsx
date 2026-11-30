import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center text-white text-center px-6"
      style={{ backgroundColor: '#0d0d0d', fontFamily: 'Inter, sans-serif' }}
    >
      <p
        className="uppercase mb-4"
        style={{ fontFamily: 'Anton, sans-serif', fontSize: 'clamp(48px, 10vw, 100px)' }}
      >
        404
      </p>
      <p className="text-white/70 mb-8">That page doesn't exist.</p>
      <Link to="/" className="text-white underline underline-offset-4">
        Back home
      </Link>
    </div>
  );
}
