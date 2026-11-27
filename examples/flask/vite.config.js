import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import vuython from 'vuython';

// Built into Flask's static folder, under the name the page loads.
export default defineConfig({
    plugins: [vuython(), vue()],
    build: {
        outDir: 'static',
        rolldownOptions: { input: 'src/main.js', output: { entryFileNames: '[name].js' } }
    }
});
