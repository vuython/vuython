// @vitest-environment node
//
// Vuython's Vite plugin: a `.vue` of Python found however its `lang` is written,
// and, saved, its setup made again from what it now says.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
