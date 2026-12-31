export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          50: '#E6F4EF',
          100: '#CBE9DF',
          200: '#9DD6C3',
          300: '#6BC0A5',
          400: '#36A886',
          500: '#219476',
          600: '#16866A',
          700: '#127058',
          800: '#0F5E4B',
          900: '#0C4A3B'
        },
        graphite: {
          50: '#F7F8F6',
          100: '#EFF2F0',
          200: '#E5EAE7',
          300: '#CFD7D3',
          400: '#9AA6A2',
          500: '#687571',
          600: '#4E5A56',
          700: '#36413E',
          800: '#202A29',
          900: '#17211F',
          950: '#101715'
        }
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(23, 33, 31, 0.04)',
        card: '0 1px 3px 0 rgba(23, 33, 31, 0.05), 0 1px 2px -1px rgba(23, 33, 31, 0.03)',
        elevated: '0 8px 24px -6px rgba(23, 33, 31, 0.09), 0 2px 6px -2px rgba(23, 33, 31, 0.04)',
        dropdown: '0 14px 32px -6px rgba(23, 33, 31, 0.12), 0 6px 12px -4px rgba(23, 33, 31, 0.06)'
      }
    }
  },
  plugins: []
};
