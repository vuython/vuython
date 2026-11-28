<script setup lang="py">
from vue import ref

books = ref([
    {"id": 1, "title": "Dune", "year": 1965, "tags": ["sf", "classic"]},
    {"id": 2, "title": "Hyperion", "year": 1989, "tags": []},
    {"id": 3, "title": "Ubik", "year": 1969, "tags": ["sf"]},
])
empty = []
scores = {"ann": 3, "bob": 5}
pairs = [((1, 2), "a"), ((3, 4), "b")]
word = "abc"
markup = "<b>bold</b>"
rows = iter(["pear"])
fruits = iter(["pear"])
amp = "&amp;"
</script>

<template>
<section id="s1"><ul>{% for book in books %}<li :key="book.id">{{ book.title }} ({{ book.year }})</li>{% endfor %}</ul></section>
<section id="s2">{% for i, book in enumerate(books) %}<b>{{ i }}:{{ book.title }}</b>{% endfor %}</section>
<section id="s3">{% for (name, score) in scores.items() %}<i>{{ name }}={{ score }}</i>{% endfor %}</section>
<section id="s4">{% for book in books if book.tags %}<b>{{ book.title }}</b>{% endfor %}</section>
<section id="s5">{% for x in empty %}<b>{{ x }}</b>{% else %}<p>none</p>{% endfor %}|{% for book in books %}<b>{{ book.id }}</b>{% else %}<p>none</p>{% endfor %}</section>
<section id="s6">{% for book in books if book.year > 2000 %}<b>{{ book.title }}</b>{% else %}<p>no recent book</p>{% endfor %}</section>
<section id="s7">{% for book in books %}<p>{% for tag in book.tags %}<i>{{ loop.index }}/{{ loop.length }} {{ tag }}</i>{% endfor %} {{ loop.index }}</p>{% endfor %}</section>
<section id="s8">{% for book in books %}<p class="{{ loop.cycle('odd', 'even') }}">{{ loop.index }} {{ loop.index0 }} {{ loop.revindex }} {{ loop.revindex0 }} {{ loop.first }} {{ loop.last }} {{ loop.length }} {{ loop.previtem.title if loop.previtem else '-' }} {{ loop.nextitem.title if loop.nextitem else '-' }}</p>{% endfor %}</section>
<section id="s9">{% for book in books if book.tags %}<i>{{ loop.index }}/{{ loop.length }} {{ loop.last }}</i>{% endfor %}</section>
<section id="s10">{% for book in books %}{% if book.year < 1966 %}<b>old</b>{% elif book.year < 1980 %}<b>mid</b>{% else %}<b>new</b>{% endif %}{% endfor %}</section>
<section id="s11">{% if books %}{% for book in books %}<i>{{ book.id }}</i>{% endfor %}{% endif %}{% if empty %}<i>never</i>{% else %}<i>empty</i>{% endif %}</section>
<section id="s12">{% for book in books %}{# a comment {{ book }} #}<i>{{ book.id }}</i>{% endfor %}</section>
<section id="s13">{% raw %}{{ book.title }} {% if x %}{% endraw %}</section>
<section id="s14">{% for ch in word %}<i>{{ ch }}</i>{% endfor %}{% for n in range(3) %}<b>{{ n }}</b>{% endfor %}</section>
<section id="s15">{% for name in scores %}<i>{{ name }}</i>{% endfor %}</section>
<section id="s16">{% for (a, b), c in pairs %}<i>{{ a }}{{ b }}{{ c }}</i>{% endfor %}</section>
<section id="s17"><p>{{ 1.0 }} {{ True }} {{ [1, 2] }} {{ {'a': 1} }} {{ markup }} {{ 'x' if 0 < 1 < 2 else 'y' }} {{ 'a' in word }}</p></section>
<section id="s18">{% for book in books %}<a href="/books/{{ book.id }}" class="b{{ loop.index }} {{ 'first' if loop.first else '' }}">{{ book.title }}</a>{% endfor %}</section>
<section id="s19">{% for book in books %}{% if loop.first %}<b>first</b>{% elif loop.last %}<b>last</b>{% else %}<b>{{ loop.index }}</b>{% endif %}{% endfor %}</section>
<section id="s20">{% for row in rows %}<span>{{ row }}</span>{% else %}<em>empty</em>{% endfor %}</section>
<section id="s21">{% for row in fruits %}<span>{{ loop.index }} {{ row }}</span>{% else %}<em>empty</em>{% endfor %}</section>
<section id="s22">{% for book
  in books
  if book.year < 1970 %}<b>{{ book.title }}</b>{% endfor %}{% for n in(range(2)) %}<i>{{ n }}</i>{% endfor %}</section>
<section id="s23"><p title="x &amp; y {{ word }}" class="it&#39;s {{ word }}">{{ "A &amp; B" }} {{ amp }}</p>{% if amp == "&amp;" %}<b>raw</b>{% endif %}{% for one in ["&lt;", "&amp;"] if one != "&amp;" %}<i>{{ one }}</i>{% endfor %}</section>
<section id="s24">{% for book in books %}<b :key = "book.id">{{ book.id }}</b>{% endfor %}{% for book in books %}<i :key=book.id>{{ book.id }}</i>{% endfor %}</section>
<section id="s25">{% for n in 1, 2 %}<b>{{ n }}</b>{% else %}<i>none</i>{% endfor %}{% for n in word, 7 %}<i>{{ n }}</i>{% endfor %}{% for n in 3, 4 %}<u>{{ loop.index }}{{ n }}</u>{% endfor %}{% for n in 1, 2 if n > 1 %}<em>{{ n }}</em>{% endfor %}{% if 0, 0 %}<s>tuple</s>{% endif %}<p title="{{ 1, 2 }}">{{ 5, 6 }}</p></section>
<section id="s26">{% raw %}<b v-if="False">pear {{ word }}</b> {{ word }} <i v-show="False">fig</i>{% endraw %}</section>
<section id="s27">{{ "</template>" }}{# </template> #}<i title="</template>">{% if "</template>" %}x{% endif %}</i></section>
<section id="s28">{% for row in ["pear"] %}<b title="Usage :key='row'" :key="row">{{ row }}</b>{% endfor %}{% for row in ["fig"] %}<i data-k=':key="row"'>{{ row }}</i>{% endfor %}</section>
<section id="s29"><i title="{{ '{% for item in items %}' }}">x</i></section>
<button @click="books.append({'id': 4, 'title': 'Solaris', 'year': 1961, 'tags': ['sf']})">add</button>
</template>
