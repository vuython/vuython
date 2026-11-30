<script setup lang="py">
items = [1, 2]
shown = True
</script>

<template>
<p class="comment">a{# one
two #}b</p>
<p class="for">{%
for item in items
%}{{ item }}{%
endfor
%}c</p>
<p class="if">{% if shown
%}a{% elif not shown
%}b{% else
%}c{%
endif %}d</p>
<p class="empty">{% for item in [] %}{{ item }}{%
else
%}none{% endfor
%}e</p>
<p class="attribute" title="{# c #}" data-x="a{# c #}b">x</p>
<button class="after" @click="items[5]">after</button>
</template>
