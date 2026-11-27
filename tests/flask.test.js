// The Flask example's component on the page its server renders: its todos read
// from the server's script of JSON, each change sent back by fetch as JSON,
// the server's null kept.
import { createApp, nextTick } from 'vue';
import { afterEach, expect, it, vi } from 'vitest';

import Todos from '../examples/flask/src/Todos.vue';

afterEach(() => {
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
});

it('shows what the server hands and sends it each change', async () => {
    const sent = [];

    vi.stubGlobal('fetch', (url, options) => {
        sent.push({ url, method: options.method, type: options.headers['Content-Type'], body: JSON.parse(options.body) });
        return Promise.resolve(new Response(null, { status: 204 }));
    });
    document.body.innerHTML = `<div id="todos"></div><script id="todos-data" type="application/json">${JSON.stringify([
        { text: 'Learn Flask', done: true, note: null },
        { text: 'Learn Vuython', done: false }
    ])}</script>`;

    const root = document.querySelector('#todos');
    const app = createApp(Todos);
    const shown = () => [...root.querySelectorAll('li')].map((li) => `${li.textContent}${li.className ? ` [${li.className}]` : ''}`);

    app.mount(root);
    await nextTick();
    expect(shown()).toEqual(['Learn Flask [done]', 'Learn Vuython']);
    expect(root.querySelector('p').textContent).toBe('1 left');

    root.querySelectorAll('li')[1].click();
    await nextTick();
    expect(shown()).toEqual(['Learn Flask [done]', 'Learn Vuython [done]']);
    expect(root.querySelector('p').textContent).toBe('0 left');

    const input = root.querySelector('input');

    input.value = 'Write a Flask app';
    input.dispatchEvent(new Event('input'));
    root.querySelector('form').dispatchEvent(new Event('submit'));
    await nextTick();
    expect(shown()).toEqual(['Learn Flask [done]', 'Learn Vuython [done]', 'Write a Flask app']);
    expect(input.value).toBe('');

    expect(sent).toEqual([
        {
            url: '/todos',
            method: 'POST',
            type: 'application/json',
            body: [
                { text: 'Learn Flask', done: true, note: null },
                { text: 'Learn Vuython', done: true }
            ]
        },
        {
            url: '/todos',
            method: 'POST',
            type: 'application/json',
            body: [
                { text: 'Learn Flask', done: true, note: null },
                { text: 'Learn Vuython', done: true },
                { text: 'Write a Flask app', done: false }
            ]
        }
    ]);
    app.unmount();
});
