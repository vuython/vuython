// @vitest-environment node
//
// Vuython's Vite plugin: a `.vue` of Python found however its `lang` is written,
// and, saved, its setup made again from what it now says.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { expect, it } from 'vitest';

import vuython from '../src/vuython.js';

it.each(['lang = "py"', "lang='py'", 'lang=py'])('finds a .vue of Python whose script says %s', (lang) => {
    expect(vuython().transform(`<script setup ${lang}>\nx = 1\n</script>\n\n<template><p>{{ x }}</p></template>\n`, '/a/App.vue')).toBeTruthy();
});

it("leaves Vue's request of a part of a .vue to Vue", () => {
    expect(vuython().load('/a/App.vue?vue&type=script&setup=true&lang.py')).toBeUndefined();
});

const component = (label) => `<script setup lang="py">\nlabel = "${label}"\n</script>\n\n<template><p>{{ label }}</p></template>\n`;

it('makes the setup of a saved .vue again', () => {
    const folder = mkdtempSync(join(tmpdir(), 'vuython-'));
    const file = join(folder, 'App.vue');
    const id = `\0virtual:vuython-setup:${file}`;
    const plugin = vuython();
    const setup = { id };
    const invalidated = [];
    const server = { moduleGraph: { getModuleById: (one) => (one === id ? setup : undefined), invalidateModule: (one) => invalidated.push(one) } };
    const loaded = () => plugin.load.call({ addWatchFile() {} }, id).code;

    writeFileSync(file, component('first'));
    expect(plugin.transform(component('first'), file)).toBeTruthy();
    expect(loaded()).toContain('first');

    writeFileSync(file, component('second'));
    expect(plugin.handleHotUpdate({ file, server, modules: ['App.vue'] })).toEqual(['App.vue', setup]);
    expect(invalidated).toEqual([setup]);
    expect(loaded()).toContain('second');
    rmSync(folder, { recursive: true });
});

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
