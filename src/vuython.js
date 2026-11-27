// Vuython's Vite plugin: a `.vue` whose `<script setup lang="py">` is Python is
// written as one of JavaScript before @vitejs/plugin-vue compiles it, its
// setup a Python module compiled at build time, as the `.py` it imports.
// Nothing is translated while the page loads.
import { resolve, dirname } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { vueOf, pythonModule } from './compile.js';

// `import vue` is the package's own module, wherever the component stands.
const OWN = { vue: fileURLToPath(new URL('./vue.py', import.meta.url)) };

// The bridge's own modules, which no file holds.
const BRIDGED = new Set(['_vue', '_vuython', '_brylters']);
// A component's setup, a module of its own, named so that no `.vue` plugin
// takes it for a component: Vite's virtual module, `\0` once resolved.
const SETUP = 'virtual:vuython-setup:';

export function vuython(options = {}) {
    // Mirrors PYTHONPATH: where `import cart` looks after the component's own folder.
    const searchPath = (options.path || []).map((one) => resolve(one));
    const setups = new Map();

    const pythonFiles = (names, fromDirectory) =>
        names.flatMap((one) =>
            BRIDGED.has(one)
                ? []
                : (OWN[one] ??
                  ([fromDirectory, ...searchPath].map((directory) => resolve(directory, `${one.replace(/\./g, '/')}.py`)).find((candidate) => existsSync(candidate)) || []))
        );
    const resolves = (from) => (module) => (BRIDGED.has(module) || pythonFiles([module], from).length > 0 ? 'file' : undefined);
    const importLines = (paths) => paths.map((path) => `import ${JSON.stringify(path)};`).join('\n');
    const setupOf = (file) => setups.get(file) ?? vueOf(readFileSync(file, 'utf8'), file);

    return {
        name: 'vuython',
        enforce: 'pre',

        resolveId(id) {
            if (id.startsWith(SETUP)) return `\0${id}`;
        },

        load(id) {
            const setup = id.startsWith(`\0${SETUP}`);

            // A `.py` file, not one of Vue's requests of a part of a `.vue`.
            if (!setup && (!id.endsWith('.py') || id.includes('?'))) return;

            // A setup's map shows the `.vue`, whose lines its Python keeps.
            const file = setup ? id.slice(SETUP.length + 1) : id;
            const text = readFileSync(file, 'utf8');
            const made = setup ? setupOf(file) : null;
            const { code, map, imports } = pythonModule(made ? made.python : text, file, { resolves: resolves(dirname(file)), sourceContent: text, lines: made?.lines });
            const prelude = importLines(pythonFiles(imports, dirname(file)));

            this.addWatchFile(file);
            if (!prelude) return { code, map };
            return { code: `${prelude}\n${code}`, map: { ...map, mappings: ';'.repeat(prelude.split('\n').length) + map.mappings } };
        },

        transform(code, id) {
            if (!id.endsWith('.vue') || !/<script\b[^>]*\blang\s*=\s*["']?py\b/.test(code)) return;

            const made = vueOf(code, id);

            if (!made) return;
            setups.set(id, made);
            return { code: made.vue, map: null };
        },

        // A `.vue` saved: its setup, a module of its own, made again with it.
        handleHotUpdate({ file, server, modules }) {
            if (!file.endsWith('.vue')) return;
            setups.delete(file);

            const setup = server.moduleGraph.getModuleById(`\0${SETUP}${file}`);

            if (!setup) return;
            server.moduleGraph.invalidateModule(setup);
            return [...modules, setup];
        }
    };
}

export default vuython;
