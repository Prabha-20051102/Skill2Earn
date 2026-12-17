/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#5145E5',
          50: '#EEF0FF',
          100: '#E0E3FF',
          500: '#5145E5',
          600: '#4338CA',
          700: '#3730A3',
        },
        secondary: {
          DEFAULT: '#8B5CF6',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
        accent: {
          DEFAULT: '#10B981',
          500: '#10B981',
          600: '#059669',
        },
        surface: '#F8FAFC',
        navy: '#172033',
        slatetext: '#64748B',
        pending: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px -4px rgba(15, 23, 42, 0.05)',
        'card-hover': '0 4px 12px rgba(81, 69, 229, 0.08), 0 16px 32px -8px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
