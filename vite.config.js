import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

import vuython from './src/vuython.js';

export default defineConfig({
    plugins: [vuython(), vue()],
    resolve: { alias: { 'vuython/bridge': fileURLToPath(new URL('./src/bridge.js', import.meta.url)) } },
    // The demo, at /demo/, built with paths relative to its page so that GitHub
    // Pages serves it under the repository's name.
    base: './',
    server: { port: 5195, strictPort: true },
    build: { rolldownOptions: { input: fileURLToPath(new URL('./demo/index.html', import.meta.url)) } },
    test: { environment: 'jsdom', include: ['tests/*.test.js'] }
});
