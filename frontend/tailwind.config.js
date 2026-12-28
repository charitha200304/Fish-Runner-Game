export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        screenIn: { from: { opacity: 0, transform: 'scale(0.985)' }, to: { opacity: 1, transform: 'scale(1)' } },
        popIn: { from: { opacity: 0, transform: 'translateY(8px) scale(0.97)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'screen-in': 'screenIn 320ms ease-out',
        'pop-in': 'popIn 220ms ease-out',
      },
    },
  },
};
