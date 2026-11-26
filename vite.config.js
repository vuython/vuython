import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

import vuython from './src/vuython.js';

export default defineConfig({
    plugins: [vuython(), vue()],
    resolve: { alias: { 'vuython/bridge': fileURLToPath(new URL('./src/bridge.js', import.meta.url)) } },
    test: { environment: 'jsdom', include: ['tests/*.test.js'] }
});
