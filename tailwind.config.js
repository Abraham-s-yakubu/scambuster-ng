/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Newsreader Variable"', 'Georgia', 'serif'],
        serif: ['"Newsreader Variable"', 'Georgia', 'serif'],
        sans: ['"Space Grotesk Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        // System monospace: saves a 40 KB font download for labels and addresses.
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', '"Roboto Mono"', '"Droid Sans Mono"', 'monospace'],
      },
      colors: {
        // One hue (about 153 degrees) for the whole brand scale.
        brand: {
          50: '#F0F9F4',
          100: '#DAF1E4',
          200: '#B5E2C9',
          300: '#82CBA4',
          400: '#4DAE82',
          500: '#2A9163',
          600: '#1B7A4E',
          700: '#166340',
          800: '#124F34',
          900: '#0E3E29',
        },
        parchment: '#F7F5EF',
        ink: '#12201A',
        line: '#D8D4C8',
        alert: '#D93A2F',
        blush: '#FDE8E6',
        gold: '#F2B33D',
      },
      // Soft shadows tinted with the ink hue (not pure black).
      boxShadow: {
        'soft-2': '0 1px 2px rgba(18, 32, 26, 0.08), 0 2px 6px -2px rgba(18, 32, 26, 0.12)',
        'soft-3': '0 1px 2px rgba(18, 32, 26, 0.08), 0 4px 12px -4px rgba(18, 32, 26, 0.16)',
        'soft-4': '0 2px 4px rgba(18, 32, 26, 0.08), 0 8px 20px -8px rgba(18, 32, 26, 0.2)',
        'soft-5': '0 2px 6px rgba(18, 32, 26, 0.1), 0 12px 28px -10px rgba(18, 32, 26, 0.24)',
        'soft-6': '0 8px 16px rgba(18, 32, 26, 0.12), 0 28px 60px -20px rgba(18, 32, 26, 0.45)',
      },
    },
  },
  plugins: [],
};
