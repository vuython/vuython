// vuejs.org's examples and tutorial, each as the site writes it in JavaScript
// (vuejs/docs at f66b582, extracted into tests/vuejs/js by extract.mjs) and as
// tests/vuejs/py writes it in Python: the same page at first, then after each
// gesture.
import { describe, expect, it } from 'vitest';

import { pages } from './vuejs/twin.js';

const javascript = import.meta.glob('./vuejs/js/*/App.vue');
const python = import.meta.glob('./vuejs/py/*/App.vue');
const names = Object.keys(python).map((one) => one.split('/')[3]).sort();

// Where the twins show Python's own text, which a page of JavaScript writes
// otherwise, or the time.
const SHOWN_OTHERWISE = {
    'examples-form-bindings': 'a box checked shows True',
    'examples-grid': 'an infinite power shows inf',
    'examples-svg': 'a float shows 100.0',
    'examples-timer': 'the time elapsed'
};

describe("vuejs.org's examples in Python", () => {
    it('has the JavaScript examples, extracted from vuejs/docs', () => {
        expect(Object.keys(javascript).length, 'node tests/vuejs/extract.mjs <vuejs/docs>/src tests/vuejs/js').toBeGreaterThan(0);
    });

    for (const name of names) {
        if (SHOWN_OTHERWISE[name]) {
            it.skip(`${name}: ${SHOWN_OTHERWISE[name]}`, () => {});
            continue;
        }
        it(name, async () => {
            const expected = await pages((await javascript[`./vuejs/js/${name}/App.vue`]()).default);

            expect(await pages((await python[`./vuejs/py/${name}/App.vue`]()).default)).toEqual(expected);
        }, 30_000);
    }
});
