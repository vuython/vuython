// A module's body runs at its import statement, as in CPython: an import under
// an `if` not taken never runs it, and one in a `try` raises its exception
// there, where the `except` takes it.
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';

import Optional from './fixtures/Optional.vue';

it("runs a module's body at its import, its exception raised there", async () => {
    const root = document.createElement('div');
    const app = createApp(Optional);

    app.mount(root);
    expect(root.querySelector('p').textContent).toBe('off');
    root.querySelector('button').click();
    await nextTick();
    expect(root.querySelector('p').textContent).toBe('fallback');
    app.unmount();
});
