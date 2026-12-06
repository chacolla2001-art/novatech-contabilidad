import type { Config } from 'tailwindcss'

export default <Config>{
  darkMode: 'class',
  content: [
    './app/components/**/*.{vue,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/composables/**/*.ts',
    './app/app.vue',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f2f5",
          100: "#dee3e9",
          200: "#bdc6d3",
          300: "#92a1b5",
          400: "#667b97",
          500: "#405b7e",
          600: "#24426B",
          700: "#20395d",
          800: "#1c314f",
          900: "#182941",
          950: "#131f32",
        },
        primary: {
          50: "#f0f2f5",
          100: "#dee3e9",
          200: "#bdc6d3",
          300: "#92a1b5",
          400: "#667b97",
          500: "#405b7e",
          600: "#24426B",
          700: "#20395d",
          800: "#1c314f",
          900: "#182941",
          950: "#131f32",
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
