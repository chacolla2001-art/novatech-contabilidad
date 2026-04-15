export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    jwtSecret: process.env.JWT_SECRET || 'default-secret',
    databaseUrl: process.env.DATABASE_URL,
  },
  app: {
    head: {
      title: 'NovaTech Contabilidad',
      meta: [
        { name: 'description', content: 'Sistema Contable NovaTech' }
      ],
    }
  }
})
