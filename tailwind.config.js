/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Rajdhani', 'sans-serif'],
        body: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        pitch: {
          950: '#06110f',
          900: '#0a1815',
          800: '#0f2520',
          700: '#16342d',
        },
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(255,255,255,0.04), 0 12px 34px rgba(3,12,11,0.26)',
        soft: '0 10px 28px rgba(0,0,0,0.18)',
      },
      backgroundImage: {
        'stadium-glow':
          'radial-gradient(circle at top, rgba(255,255,255,0.16), transparent 28%), radial-gradient(circle at 20% 20%, rgba(80,255,180,0.10), transparent 24%), radial-gradient(circle at 80% 10%, rgba(255,190,92,0.16), transparent 22%), linear-gradient(180deg, rgba(4,10,10,0.4), rgba(4,10,10,0.84))',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 rgba(0,0,0,0)' },
          '50%': {
            boxShadow: '0 0 30px rgba(255, 200, 120, 0.18)',
          },
        },
        fadeSlide: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-120%)' },
          '100%': { transform: 'translateX(120%)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2.8s ease-in-out infinite',
        'fade-slide': 'fadeSlide 0.6s ease both',
        shimmer: 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
}
