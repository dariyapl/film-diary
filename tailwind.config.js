// ЦВЕТА: меняйте здесь — они применяются во всём приложении
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#15161c',       // фон страницы (графит)
        surface: '#1d1f27',  // карточки, панели
        raised: '#272a35',   // поля ввода, приподнятые элементы
        ink: '#ecedf3',      // основной текст
        mute: '#9a9db0',     // второстепенный текст
        violet: '#9b8cf2',   // главный акцент
        teal: '#58c9bd',     // акцент: «любимое», успех
        rose: '#ef8fb4',     // акцент: рейтинг, избранное
      },
      fontFamily: { sans: ['Manrope', 'Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
