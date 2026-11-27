<script setup lang="py">
title = "Café Society: Summer's End 2026"
when = "2026-09-08T12:00:00Z"
item = {"name": "rice", "price": 2}
html = "<p>caf&eacute; <b>au lait</b></p>"
</script>

<template>
  <dl class="pairs">
    <dt>slugify</dt>
    <dd class="slug">{{ slugify(title) }}</dd>
    <dt>date</dt>
    <dd class="date">{{ date(when, "long", None, "en-US") }}</dd>
    <dt>from_now</dt>
    <dd class="since">{{ from_now(when, "en-US") }}</dd>
    <dt>to_json</dt>
    <dd class="json">{{ to_json(item) }}</dd>
    <dt>strip_tags</dt>
    <dd class="strip">{{ strip_tags(html) }}</dd>
    <dt>urlencode</dt>
    <dd class="url">{{ urlencode({"q": "a/b"}) }}</dd>
  </dl>
</template>
