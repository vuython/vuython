// Vuython's Vite plugin: a `.vue` whose `<script setup lang="py">` is Python is
// written as one of JavaScript before @vitejs/plugin-vue compiles it, its
// setup a Python module compiled at build time, as the `.py` it imports.
// Nothing is translated while the page loads.
import { basename, dirname, relative, resolve } from 'node:path';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { vueOf, pythonModule } from './compile.js';

// `import vue` is the package's own module, wherever the component stands, and
// `import jinjascript` JinjaScript's, which hands vue.py Jinja's loop.
const OWN = { vue: fileURLToPath(new URL('./vue.py', import.meta.url)), jinjascript: fileURLToPath(import.meta.resolve('jinjascript/jinjascript.py')) };

// The bridge's own modules, which no file holds.
const BRIDGED = new Set(['_vue', '_vuython', '_brylters']);
// A component's setup, a module of its own, named so that no `.vue` plugin
// takes it for a component: Vite's virtual module, `\0` once resolved.
const SETUP = 'virtual:vuython-setup:';
// The query a `.py` is served under as the module whose body waits for an import.
const WAITING = '?python';

export function vuython(options = {}) {
    // Mirrors PYTHONPATH: where `import cart` looks after the component's own folder.
    const searchPath = (options.path || []).map((one) => resolve(one));
    const setups = new Map();
    const claimed = new Map();

    // A module found by its file name alone, beside the component or on the
    // path, as Svelthon finds one: a directory is no package, which Brycomp
    // refuses with what to write instead.
    const pythonFiles = (names, fromDirectory) =>
        names.flatMap((one) =>
            BRIDGED.has(one)
                ? []
                : (OWN[one] ?? ([fromDirectory, ...searchPath].map((directory) => resolve(directory, `${one}.py`)).find((candidate) => existsSync(candidate)) || []))
        );
    const resolves = (from) => (module) => {
        if (BRIDGED.has(module) || pythonFiles([module], from).length > 0) return 'file';

        const [first] = module.split('.');

        return [from, ...searchPath].some((directory) => statSync(resolve(directory, first), { throwIfNoEntry: false })?.isDirectory()) ? 'package' : undefined;
    };
    // The name Python imports a `.py` by, its file name, one file to a name, as
    // Svelthon claims it: `a/labels.py` and `b/labels.py` are both `labels`, and
    // `import labels` cannot say which directory it means, so the second is
    // refused; a first one gone is a rename.
    const claim = (file) => {
        const name = basename(file, '.py');
        const first = claimed.get(name);

        if (first !== undefined && first !== file && existsSync(first)) {
            throw new Error(
                `vuython — \`${relative(process.cwd(), file)}\` and \`${relative(process.cwd(), first)}\` are both imported as \`${name}\`, ` +
                    `so one would silently replace the other. Rename one of them: a module's Python name is its file name, ` +
                    `and \`import ${name}\` cannot say which directory it means.`
            );
        }
        claimed.set(name, file);
    };
    const importLines = (paths) => paths.map((path) => `import ${JSON.stringify(path)};`).join('\n');
    const setupOf = (file) => setups.get(file) ?? vueOf(readFileSync(file, 'utf8'), file);

    return {
        name: 'vuython',
        enforce: 'pre',

        resolveId(id) {
            if (id.startsWith(SETUP)) return `\0${id}`;
        },

        // A `.py` is served twice, as Svelthon serves it. Under `?python`, the
        // module itself, whose body waits for an import, which the `.py` it
        // imports are evaluated as first. Under its own path, what JavaScript
        // imports: the same module, its body run as it is evaluated.
        load(id) {
            const setup = id.startsWith(`\0${SETUP}`);
            const waiting = id.endsWith(`.py${WAITING}`);

            // A `.py` file, not one of Vue's requests of a part of a `.vue`.
            if (!setup && !waiting && (!id.endsWith('.py') || id.includes('?'))) return;

            // A setup's map shows the `.vue`, whose lines its Python keeps.
            const file = setup ? id.slice(SETUP.length + 1) : waiting ? id.slice(0, -WAITING.length) : id;
            const text = readFileSync(file, 'utf8');
            const made = setup ? setupOf(file) : null;

            if (!setup) claim(file);
            const { code, map, imports, facade } = pythonModule(made ? made.python : text, file, { resolves: resolves(dirname(file)), sourceContent: text, lines: made?.lines });

            this.addWatchFile(file);
            if (!setup && !waiting) return { code: facade(`${file}${WAITING}`), map: null };

            const prelude = importLines(pythonFiles(imports, dirname(file)).map((path) => `${path}${WAITING}`));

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

        // A `.vue` saved: its setup, a module of its own, made again with it,
        // at the time of the update, which the `.vue` imports it again at;
        // after Vue's plugin, which hands on the modules of the `.vue` alone.
        hotUpdate: {
            order: 'post',
            handler({ file, modules, timestamp }) {
                if (!file.endsWith('.vue')) return;
                setups.delete(file);

                const graph = this.environment.moduleGraph;
                const setup = graph.getModuleById(`\0${SETUP}${file}`);

                if (!setup) return;
                graph.invalidateModule(setup, new Set(), timestamp, true);
                return [...new Set([...modules, setup])];
            }
        }
    };
}

export default vuython;
