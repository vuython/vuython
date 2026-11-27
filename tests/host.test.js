// What Bryntime asks of Vue (`host`): its subscription, which Brylters' clock
// and a class's name changed wake their readers by.
import { createApp, nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';

import Posted from './fixtures/Posted.vue';

afterEach(() => vi.useRealTimers());

it('shows a relative time again as time passes, and a class attribute written', async () => {
    vi.useFakeTimers();

    const root = document.createElement('div');
    const app = createApp(Posted);

    app.mount(root);
    await nextTick();

    const [time, label] = root.querySelectorAll('p');

    expect(time.textContent).toBe('59 seconds ago');
    vi.advanceTimersByTime(61000);
    await nextTick();
    expect(time.textContent).toBe('2 minutes ago');

    expect(label.textContent).toBe('draft');
    root.querySelector('button').click();
    await nextTick();
    expect(label.textContent).toBe('published');
    app.unmount();
});
