import withNuxt from './.nuxt/eslint.config.mjs'

// `prismicio-types.d.ts` est généré par la CLI Prismic
export default withNuxt({ ignores: ['prismicio-types.d.ts'] }, {
  rules: {
    'vue/no-v-html': 'off',
    'vue/multi-word-component-names': 'off',
  },
})
