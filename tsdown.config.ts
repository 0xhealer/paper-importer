import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts'],
  outDir: 'lib',
  format: ['cjs'],
  minify: true,
  sourcemap: true,
  clean: true,
  outExtensions: () => ({ js: '.cjs' }),
  outputOptions: { exports: 'default' },
  treeshake: true,
  deps: {
    neverBundle: [
      'react',
      'react/jsx-runtime',
      'inkdrop',
      'event-kit',
      'inkdrop-model',
      'react-redux'
    ]
  }
})
