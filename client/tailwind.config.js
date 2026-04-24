/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
        },
        status: {
          pending: '#ef4444',
          verified: '#f59e0b',
          progress: '#3b82f6',
          resolved: '#10b981',
        },
      },
    },
  },
  plugins: [],
};
