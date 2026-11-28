// @vitest-environment node
//
// Vuython's Vite plugin: a `.vue` of Python found however its `lang` is written,
// and, saved, its setup made again from what it now says.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { createServer } from 'vite';
import { expect, it } from 'vitest';

import vuython from '../src/vuython.js';

it.each(['lang = "py"', "lang='py'", 'lang=py'])('finds a .vue of Python whose script says %s', (lang) => {
    expect(vuython().transform(`<script setup ${lang}>\nx = 1\n</script>\n\n<template><p>{{ x }}</p></template>\n`, '/a/App.vue')).toBeTruthy();
});

it("leaves Vue's request of a part of a .vue to Vue", () => {
    expect(vuython().load('/a/App.vue?vue&type=script&setup=true&lang.py')).toBeUndefined();
});

const component = (label) => `<script setup lang="py">\nlabel = "${label}"\n</script>\n\n<template><p>{{ label }}</p></template>\n`;

// Vite's own server, Vue's plugin after Vuython's: the `.vue` the browser
// imports again imports its setup again too, at a new time, made from what the
// file now says.
it('hands the browser the setup of a saved .vue, made again', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'vuython-'));
    const file = join(folder, 'App.vue');

    writeFileSync(file, component('first'));

    // Vuython's and Vue's own, which the project in /tmp has not.
    const alias = { 'vuython/bridge': fileURLToPath(new URL('../src/bridge.js', import.meta.url)), vue: fileURLToPath(import.meta.resolve('vue')) };
    const server = await createServer({ root: folder, configFile: false, logLevel: 'silent', plugins: [vuython(), vue()], resolve: { alias }, server: { middlewareMode: true, ws: false } });
    const setup = async () => {
        const [, url] = (await server.transformRequest('/App.vue')).code.match(/import vuythonNamespace from "([^"]+)"/);

        return { url, code: (await server.transformRequest(url.replace(/^\/@id\/__x00__/, '\0').replace(/\?.*$/, ''))).code };
    };

    try {
        expect((await setup()).code).toContain('first');
        writeFileSync(file, component('second'));

        let made = await setup();

        for (let tries = 0; tries < 50 && !/[?&]t=\d/.test(made.url); tries++) {
            await new Promise((resolve) => setTimeout(resolve, 100));
            made = await setup();
        }
        expect(made.url).toMatch(/[?&]t=\d/);
        expect(made.code).toContain('second');
    } finally {
        await server.close();
        rmSync(folder, { recursive: true });
    }
}, 20_000);

// A module's Python name is its file name, as in Svelthon: two files of one
// name refused, the first one gone a rename; a directory no package.
it('refuses two .py of one name, and takes a rename', () => {
    const folder = mkdtempSync(join(tmpdir(), 'vuython-'));
    const left = join(folder, 'a', 'labels.py');
    const right = join(folder, 'b', 'labels.py');
    const plugin = vuython();
    // The module itself, whose body waits for an import.
    const load = (file) => plugin.load.call({ addWatchFile() {} }, `${file}?python`);

    mkdirSync(dirname(left));
    mkdirSync(dirname(right));
    writeFileSync(left, 'label = "left"\n');
    writeFileSync(right, 'label = "right"\n');
    expect(load(left).code).toContain('left');
    expect(() => load(right)).toThrow(/are both imported as `labels`/);
    rmSync(left);
    expect(load(right).code).toContain('right');
    rmSync(folder, { recursive: true });
});

it('refuses an import through a directory, with what to write instead', () => {
    const folder = mkdtempSync(join(tmpdir(), 'vuython-'));
    const file = join(folder, 'App.vue');
    const code = '<script setup lang="py">\nfrom catalog.titles import label\n</script>\n\n<template><p>{{ label }}</p></template>\n';
    const plugin = vuython();

    mkdirSync(join(folder, 'catalog'));
    writeFileSync(join(folder, 'catalog', 'titles.py'), 'label = "title"\n');
    writeFileSync(file, code);
    plugin.transform(code, file);
    expect(() => plugin.load.call({ addWatchFile() {} }, `\0virtual:vuython-setup:${file}`)).toThrow(/`catalog` is a directory/);
    rmSync(folder, { recursive: true });
});
