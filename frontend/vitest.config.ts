import { defineConfig } from 'vitest/config'
import path from 'path'

// Vitest config kept separate from vite.config.js so the dev server config
// (proxy/env) does not leak into the test runner.
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // All tests live under test/ (not src/); @test/* points there so test
      // helpers like the shared MSW setup import cleanly.
      '@test': path.resolve(__dirname, './test'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
    include: ['test/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'cobertura'],
      reportsDirectory: './coverage',
      include: ['src/regionAPI/**', 'src/middleware/**'],
    },
    reporters: ['default', 'junit'],
    outputFile: { junit: './test-results/junit.xml' },
  },
})
