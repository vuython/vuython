// An example of vuejs.org mounted by Vue, its pages: the first, then one after
// each gesture in turn, a click on each button and paragraph, a text typed in
// each field, each box checked and each list's last option picked.
import { createApp, nextTick } from 'vue';

window.alert = () => {};
window.confirm = () => true;
window.prompt = () => '';

// The same draws for both twins, from the start of each.
let seed = 1;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A page without the template's own comments, which Vue keeps in dev mode and
// the Python twins do not copy: its own markers, `<!--v-if-->`, kept.
const page = (root) => root.innerHTML.replace(/<!--(?!v-if-->|\[-->|\]-->|-->)[\s\S]*?-->/g, '');

const settle = async () => {
    for (let i = 0; i < 3; i++) await nextTick();
};

export async function pages(component) {
    const root = document.createElement('div');
    const app = createApp(component);
    const seen = [];
    let failed = null;

    seed = 1;
    app.config.errorHandler = (error) => (failed ??= error);
    app.config.warnHandler = () => {};
    document.body.append(root);
    app.mount(root);
    await settle();
    seen.push(page(root));

    const gestures = [
        ...[...root.querySelectorAll('button, p')].map((one, at) => [`click ${one.tagName.toLowerCase()} ${at}`, () => one.click()]),
        ...[...root.querySelectorAll('input:not([type]), input[type=text], input[type=number], textarea')].map((one, at) => [
            `type ${at}`,
            () => {
                one.value = '42';
                one.dispatchEvent(new Event('input'));
                one.dispatchEvent(new Event('change'));
            }
        ]),
        ...[...root.querySelectorAll('input[type=checkbox], input[type=radio]')].map((one, at) => [`check ${at}`, () => one.click()]),
        ...[...root.querySelectorAll('select')].map((one, at) => [
            `pick ${at}`,
            () => {
                if (!one.options.length) return;
                one.options[one.options.length - 1].selected = true;
                one.dispatchEvent(new Event('change'));
            }
        ])
    ];

    for (const [name, gesture] of gestures.slice(0, 16)) {
        if (!root.isConnected) break;
        gesture();
        await settle();
        seen.push(`${name}: ${page(root)}`);
    }
    app.unmount();
    root.remove();
    if (failed) throw failed;
    return seen;
}
