// @vitest-environment node
//
// Vuython's Vite plugin: a `.vue` of Python found however its `lang` is written.
import { expect, it } from 'vitest';

import vuython from '../src/vuython.js';

it.each(['lang = "py"', "lang='py'", 'lang=py'])('finds a .vue of Python whose script says %s', (lang) => {
    expect(vuython().transform(`<script setup ${lang}>\nx = 1\n</script>\n\n<template><p>{{ x }}</p></template>\n`, '/a/App.vue')).toBeTruthy();
});

it("leaves Vue's request of a part of a .vue to Vue", () => {
    expect(vuython().load('/a/App.vue?vue&type=script&setup=true&lang.py')).toBeUndefined();
});
