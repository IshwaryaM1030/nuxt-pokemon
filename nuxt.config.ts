import { resolve } from 'node:path'

export default defineNuxtConfig({
  compatibilityDate: '2026-04-09',

  modules: [
    '@stonecrop/nuxt',
    'nuxt-graphql-middleware',
  ],

  stonecrop: {
    docbuilder: false,
    doctypesDir: 'doctypes',
    routeStrategy: () => [
      {
        name: 'doctype-list',
        path: '/:doctype',
        file: resolve(__dirname, './app/pages/index.vue'),
      },
      {
        name: 'doctype-detail',
        path: '/:doctype/:id',
        file: resolve(__dirname, './app/pages/index.vue'),
      },
    ],
  },

  graphqlMiddleware: {
    graphqlEndpoint: 'https://graphql.pokeapi.co/v1beta2',
    downloadSchema: true,
    autoImportPatterns: [
      './app/graphql/**/*.graphql',
    ],
  },

  ssr: false,

  typescript: { strict: true },
  devtools: { enabled: true },
})
