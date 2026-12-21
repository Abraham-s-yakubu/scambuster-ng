/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Newsreader Variable"', 'Georgia', 'serif'],
        serif: ['"Newsreader Variable"', 'Georgia', 'serif'],
        sans: ['"Space Grotesk Variable"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        parchment: '#F4F1EA',
        ink: '#111111',
        acid: '#CCFF00',
        alert: '#FF3B30',
        blush: '#FFE4E6',
      },
      boxShadow: {
        'brutal-2': '2px 2px 0px #111111',
        'brutal-3': '3px 3px 0px #111111',
        'brutal-4': '4px 4px 0px #111111',
        'brutal-5': '5px 5px 0px #111111',
        'brutal-6': '6px 6px 0px #111111',
      },
    },
  },
  plugins: [],
};
