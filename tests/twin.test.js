// A component written in Python against the same written in JavaScript, both
// mounted by Vue: the same page at first, and after the same clicks.
import { createApp, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import Counter from './fixtures/Counter.vue';
import CounterJs from './fixtures/CounterJs.vue';

// The page a component makes, and after each click handed, by a button's class.
async function pages(component, clicks) {
    const root = document.createElement('div');
    const app = createApp(component);
    const seen = [];

    document.body.append(root);
    app.mount(root);
    seen.push(root.innerHTML);
    for (const name of clicks) {
        root.querySelector(`button.${name}`).click();
        await nextTick();
        seen.push(root.innerHTML);
    }
    app.unmount();
    root.remove();
    return seen;
}

describe('a component in Python', () => {
    it('renders as its JavaScript twin, then after each click', async () => {
        const clicks = ['up', 'add', 'up', 'up', 'add'];

        const python = await pages(Counter, clicks);

        expect(python).toEqual(await pages(CounterJs, clicks));
        // What the clicks did, there to be compared.
        expect(python.at(-1)).toContain('3 × 2 = 6');
        expect(python.at(-1)).toContain('2: CUP 2');
        expect(python.at(-1)).toContain('<p>big</p>');
    });
});
