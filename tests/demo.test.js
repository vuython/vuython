// The demo's page, each card after its gestures, so that the page online
// cannot drift from what Vuython does.
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';

import App from '../demo/App.vue';

it('shows each card of the demo and answers its gestures', async () => {
    const root = document.createElement('div');
    const app = createApp(App);
    const errors = [];
    const card = (title) => [...root.querySelectorAll('.card')].find((one) => one.querySelector('h2').textContent === title);
    // Each text of the card apart, as the page shows them.
    const text = (title) => {
        const walker = document.createTreeWalker(card(title).querySelector('.demo'), NodeFilter.SHOW_TEXT);
        const parts = [];

        for (let node = walker.nextNode(); node; node = walker.nextNode()) parts.push(node.data);
        return parts.join(' ').replace(/\s+/g, ' ').trim();
    };
    const type = (title, value, selector = 'input') => {
        const input = card(title).querySelector(selector);

        input.value = value;
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new Event('change'));
    };
    const click = (title, selector, at = 0) => card(title).querySelectorAll(selector)[at].click();

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    document.body.append(root);
    app.mount(root);
    await nextTick();
    expect(root.querySelectorAll('.card')).toHaveLength(10);

    type('A prop', 'Grace');
    type('A list changed in place', '20');
    card('A list changed in place').querySelector('form').dispatchEvent(new Event('submit'));
    await nextTick();
    click('A list changed in place', 'li button');
    click('The dot that finds a key', 'li button', 1);
    click('The dot that finds a key', 'li button', 1);
    type("Jinja's loop", 'an');
    type('A prop that travels back up', 'hello');
    click('A shared module', '.row button', 0);
    click('A shared module', '.row button', 1);
    click('A context', 'button');
    click('A slot, a group', 'input[type=checkbox]');
    click('A slot, a group', '.row button');
    click('A slot, a group', 'input[type=radio]', 1);
    click('An effect', 'button');
    await nextTick();

    expect(text('A prop')).toBe('Hello Grace!');
    expect(text('A list changed in place')).toContain('average: 14.3');
    expect(text('The dot that finds a key')).toBe('lentils: 3 + rice: 3 + total 6 · 2 keys per row');
    expect(text("Jinja's loop")).toBe('1/1 banana, first, last');
    expect(text('A prop that travels back up')).toContain('the parent reads: “hello”');
    expect(text('A shared module')).toContain('2 item(s), €5 lentils rice');
    expect(text('A context')).toContain('red');
    expect(text('A slot, a group')).toContain("ticked ['rice', 'pepper']");
    expect(text('A slot, a group')).toContain('picked b');
    expect(text('The filters')).toContain('café-society-summer-s-end-2026');
    expect(text('The filters')).toContain('q=a%2Fb');
    expect(text('An effect')).toContain('every 200 ms');

    type("Jinja's loop", 'zz');
    click('A prop that travels back up', 'button');
    click('A shared module', '.lines + button');
    await nextTick();

    expect(text("Jinja's loop")).toBe('no fruit');
    expect(text('A prop that travels back up')).toContain('the parent reads: “”');
    expect(text('A shared module')).toContain('empty cart');
    expect(errors).toEqual([]);
    app.unmount();
    root.remove();
});
