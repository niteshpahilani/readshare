/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#176B45',
          deep: '#104D35',
          bg: '#F7F8F4',
          light: '#E8F5EC',
          accent: '#D7E9D7',
          ink: '#202820',
          muted: '#737B73',
          border: '#E2E6DE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      boxShadow: {
        editorial: '0 2px 12px rgba(16, 77, 53, 0.05)',
        'editorial-hover': '0 12px 28px rgba(16, 77, 53, 0.10)',
      },
    },
  },
  plugins: [],
};
