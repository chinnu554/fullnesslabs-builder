/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#09090B',
          secondary: '#111114',
          card: '#18181B',
        },
        accent: {
          primary: '#8B5CF6',
          secondary: '#6366F1',
        },
        text: {
          primary: '#FAFAFA',
          secondary: '#A1A1AA',
        },
        border: {
          subtle: '#27272A',
        },
        status: {
          success: '#22C55E',
          error: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
