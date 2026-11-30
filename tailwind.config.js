/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Foreground colour that flips per page theme (see src/index.css).
        // Use text-fg, text-fg/70, border-fg/20, bg-fg/10 ...
        fg: 'rgb(var(--fg) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Anton', 'sans-serif'],
        // Body copy: Lazy Dog (file in /public/fonts), Inter until the file is added.
        body: ['"Lazy Dog"', 'Inter', 'sans-serif'],
        plain: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
