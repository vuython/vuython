// The template of Python against Jinja itself: each of its forms, a section of
// Jinja.vue, shown as Jinja2 3.1.6 renders the same template with the same
// values, on CPython 3.14 with autoescape on as Flask has it; at first, then
// after the list it walks grows. A loop's values read once, for its
// `{% else %}` too, as Jinja reads them. And the line ends a form spans
// showing nothing.
import { createApp, nextTick } from 'vue';
import { expect, it } from 'vitest';

import Called from './fixtures/Called.vue';
import Jinja from './fixtures/Jinja.vue';
import Lined from './fixtures/Lined.vue';

const JINJA = {
    first: {
        s1: '<ul><li :key="book.id">Dune (1965)</li><li :key="book.id">Hyperion (1989)</li><li :key="book.id">Ubik (1969)</li></ul>',
        s2: '<b>0:Dune</b><b>1:Hyperion</b><b>2:Ubik</b>',
        s3: '<i>ann=3</i><i>bob=5</i>',
        s4: '<b>Dune</b><b>Ubik</b>',
        s5: '<p>none</p>|<b>1</b><b>2</b><b>3</b>',
        s6: '<p>no recent book</p>',
        s7: '<p><i>1/2 sf</i><i>2/2 classic</i> 1</p><p> 2</p><p><i>1/1 sf</i> 3</p>',
        s8: '<p class="odd">1 0 3 2 True False 3 - Hyperion</p><p class="even">2 1 2 1 False False 3 Dune Ubik</p><p class="odd">3 2 1 0 False True 3 Hyperion -</p>',
        s9: '<i>1/2 False</i><i>2/2 True</i>',
        s10: '<b>old</b><b>new</b><b>mid</b>',
        s11: '<i>1</i><i>2</i><i>3</i><i>empty</i>',
        s12: '<i>1</i><i>2</i><i>3</i>',
        s13: '{{ book.title }} {% if x %}',
        s14: '<i>a</i><i>b</i><i>c</i><b>0</b><b>1</b><b>2</b>',
        s15: '<i>ann</i><i>bob</i>',
        s16: '<i>12a</i><i>34b</i>',
        s17: '<p>1.0 True [1, 2] {&#39;a&#39;: 1} &lt;b&gt;bold&lt;/b&gt; x True</p>',
        s18: '<a href="/books/1" class="b1 first">Dune</a><a href="/books/2" class="b2 ">Hyperion</a><a href="/books/3" class="b3 ">Ubik</a>',
        s19: '<b>first</b><b>2</b><b>last</b>',
        s20: '<span>pear</span>',
        s21: '<span>1 pear</span>',
        s22: '<b>Dune</b><b>Ubik</b><i>0</i><i>1</i>',
        s23: '<p title="x &amp; y abc" class="it&#39;s abc">A &amp;amp; B &amp;amp;</p><b>raw</b><i>&amp;lt;</i>',
        s24: '<b :key = "book.id">1</b><b :key = "book.id">2</b><b :key = "book.id">3</b><i :key=book.id>1</i><i :key=book.id>2</i><i :key=book.id>3</i>',
        s25: '<b>1</b><b>2</b><i>abc</i><i>7</i><u>13</u><u>24</u><em>2</em><s>tuple</s><p title="(1, 2)">(5, 6)</p>',
        s26: '<b v-if="False">pear {{ word }}</b> {{ word }} <i v-show="False">fig</i>',
        s27: '&lt;/template&gt;<i title="</template>">x</i>',
        s28: `<b title="Usage :key='row'" :key="row">pear</b><i data-k=':key="row"'>fig</i>`,
        s29: '<i title="{% for item in items %}">x</i>'
    },
    added: {
        s1: '<ul><li :key="book.id">Dune (1965)</li><li :key="book.id">Hyperion (1989)</li><li :key="book.id">Ubik (1969)</li><li :key="book.id">Solaris (1961)</li></ul>',
        s2: '<b>0:Dune</b><b>1:Hyperion</b><b>2:Ubik</b><b>3:Solaris</b>',
        s3: '<i>ann=3</i><i>bob=5</i>',
        s4: '<b>Dune</b><b>Ubik</b><b>Solaris</b>',
        s5: '<p>none</p>|<b>1</b><b>2</b><b>3</b><b>4</b>',
        s6: '<p>no recent book</p>',
        s7: '<p><i>1/2 sf</i><i>2/2 classic</i> 1</p><p> 2</p><p><i>1/1 sf</i> 3</p><p><i>1/1 sf</i> 4</p>',
        s8: '<p class="odd">1 0 4 3 True False 4 - Hyperion</p><p class="even">2 1 3 2 False False 4 Dune Ubik</p><p class="odd">3 2 2 1 False False 4 Hyperion Solaris</p><p class="even">4 3 1 0 False True 4 Ubik -</p>',
        s9: '<i>1/3 False</i><i>2/3 False</i><i>3/3 True</i>',
        s10: '<b>old</b><b>new</b><b>mid</b><b>old</b>',
        s11: '<i>1</i><i>2</i><i>3</i><i>4</i><i>empty</i>',
        s12: '<i>1</i><i>2</i><i>3</i><i>4</i>',
        s13: '{{ book.title }} {% if x %}',
        s14: '<i>a</i><i>b</i><i>c</i><b>0</b><b>1</b><b>2</b>',
        s15: '<i>ann</i><i>bob</i>',
        s16: '<i>12a</i><i>34b</i>',
        s17: '<p>1.0 True [1, 2] {&#39;a&#39;: 1} &lt;b&gt;bold&lt;/b&gt; x True</p>',
        s18: '<a href="/books/1" class="b1 first">Dune</a><a href="/books/2" class="b2 ">Hyperion</a><a href="/books/3" class="b3 ">Ubik</a><a href="/books/4" class="b4 ">Solaris</a>',
        s19: '<b>first</b><b>2</b><b>3</b><b>last</b>',
        s20: '<span>pear</span>',
        s21: '<span>1 pear</span>',
        s22: '<b>Dune</b><b>Ubik</b><b>Solaris</b><i>0</i><i>1</i>',
        s23: '<p title="x &amp; y abc" class="it&#39;s abc">A &amp;amp; B &amp;amp;</p><b>raw</b><i>&amp;lt;</i>',
        s24: '<b :key = "book.id">1</b><b :key = "book.id">2</b><b :key = "book.id">3</b><b :key = "book.id">4</b><i :key=book.id>1</i><i :key=book.id>2</i><i :key=book.id>3</i><i :key=book.id>4</i>',
        s25: '<b>1</b><b>2</b><i>abc</i><i>7</i><u>13</u><u>24</u><em>2</em><s>tuple</s><p title="(1, 2)">(5, 6)</p>',
        s26: '<b v-if="False">pear {{ word }}</b> {{ word }} <i v-show="False">fig</i>',
        s27: '&lt;/template&gt;<i title="</template>">x</i>',
        s28: `<b title="Usage :key='row'" :key="row">pear</b><i data-k=':key="row"'>fig</i>`,
        s29: '<i title="{% for item in items %}">x</i>'
    }
};

// A section's HTML read back by the page's parser: Vue's comments and empty
// anchors left out, the attributes Vue takes for itself, `:key`, and a class
// as the names it holds, which Vue writes without Jinja's spaces around them.
function html(node) {
    const copy = node.cloneNode(true);
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT);
    const gone = [];

    for (let one = walker.nextNode(); one; one = walker.nextNode()) if (one.nodeType === Node.COMMENT_NODE || one.data === '') gone.push(one);
    for (const one of gone) one.remove();
    for (const one of copy.querySelectorAll('*')) {
        for (const name of one.getAttributeNames()) if (name.startsWith(':')) one.removeAttribute(name);
        if (one.hasAttribute('class')) one.setAttribute('class', [...one.classList].join(' '));
    }
    copy.normalize();
    return copy.innerHTML;
}

const jinja = (text) => {
    const section = document.createElement('section');

    section.innerHTML = text;
    return html(section);
};

const sections = (root) => Object.fromEntries([...root.querySelectorAll('section')].map((one) => [one.id, html(one)]));
const expected = (state) => Object.fromEntries(Object.entries(JINJA[state]).map(([id, text]) => [id, jinja(text)]));

it("renders each of Jinja's forms as Jinja does", async () => {
    const root = document.createElement('div');
    const app = createApp(Jinja);
    const errors = [];

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    await nextTick();
    expect(errors).toEqual([]);
    expect(sections(root)).toEqual(expected('first'));

    root.querySelector('button').click();
    await nextTick();
    expect(errors).toEqual([]);
    expect(sections(root)).toEqual(expected('added'));
    app.unmount();
});

it("calls a loop's values once, for its else too, and walks them once, as Jinja does", async () => {
    const root = document.createElement('div');
    const app = createApp(Called);

    app.mount(root);
    await nextTick();
    // Jinja's render of `produce()`, `["pear"]` at its first call, `[]` after,
    // and of `rows`, whose `__iter__` hands the same at its first call.
    expect([...root.querySelectorAll('section')].map(html)).toEqual([jinja('<span>pear</span>'), jinja('<span>pear</span>')]);
    app.unmount();
});

it('shows nothing of a comment, in the text or in an attribute, nor of the line ends a form spans, as Jinja, and keeps the lines past them', async () => {
    const root = document.createElement('div');
    const app = createApp(Lined);
    const errors = [];

    app.config.errorHandler = (error) => errors.push(String(error?.message ?? error));
    app.mount(root);
    await nextTick();

    // Jinja's render of each paragraph, with the same values.
    const shown = ['comment', 'for', 'if', 'empty'].map((one) => root.querySelector(`.${one}`).textContent);
    const attribute = root.querySelector('.attribute');

    root.querySelector('button.after').click();
    await nextTick();
    app.unmount();

    expect(shown).toEqual(['ab', '12c', 'ad', 'nonee']);
    expect([attribute.getAttribute('title'), attribute.getAttribute('data-x')]).toEqual(['', 'ab']);
    expect(errors.join('\n')).toMatch(/IndexError[^\n]*Lined\.vue:24\b/);
});
