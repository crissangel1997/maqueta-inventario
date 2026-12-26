tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        appbg: '#F9F8FC',
        surface: '#FFFFFF',
        borderlight: '#EAE6F3',
        brand: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          lavender: '#F3E8FF',
        },
        biche: {
          50: '#F7FEE7',
          100: '#ECFCCB',
          200: '#D9F99D',
          300: '#BEF264',
          400: '#A3E635',
          500: '#84CC16',
          600: '#65A30D',
          dark: '#365314',
        }
      },
      boxShadow: {
        soft: '0 2px 14px rgba(124, 58, 237, 0.045)',
        card: '0 4px 20px rgba(30, 20, 60, 0.04)',
        modal: '0 20px 60px rgba(30, 15, 65, 0.14)',
      }
    }
  }
};
