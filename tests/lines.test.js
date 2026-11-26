// A Python error names the line of the `.vue` the author wrote, a line of the
// script as a line of the template: the module Vuython makes keeps them.
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';

import Broken from './fixtures/Broken.vue';

it("names the .vue's line of a Python error", async () => {
    const root = document.createElement('div');
    const app = createApp(Broken);
    const errors = [];

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    root.querySelector('button.boom').click();
    await nextTick();
    app.unmount();

    expect(errors.join('\n')).toMatch(/ZeroDivisionError[^\n]*Broken\.vue:8\b/);
});

it("names the .vue's line of an error of the template, past the functions laid out before it", async () => {
    const root = document.createElement('div');
    const app = createApp(Broken);
    const errors = [];

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    root.querySelector('button.one').click();
    await nextTick();
    app.unmount();

    // The second expression of its line, whose Python lies a line below.
    expect(errors.join('\n')).toMatch(/AttributeError[^\n]*Broken\.vue:22\b/);
});

it("names the .vue's line of an error a callback Vue calls raises, its message an Error's", async () => {
    const root = document.createElement('div');
    const app = createApp(Broken);
    const errors = [];

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    root.querySelector('button.two').click();
    await nextTick();
    app.unmount();

    expect(errors.join('\n')).toMatch(/ValueError: two[^\n]*Broken\.vue:13\b/);
});
