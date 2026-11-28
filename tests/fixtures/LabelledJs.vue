<script setup>
defineProps({
  name: { type: String, default: 'pear' },
  shout: { type: String, default: (props) => props.name.toUpperCase() },
  firstName: { type: String, default: 'ada' },
  greeting: { type: String, default: (props) => 'hi ' + props.firstName },
  made: { type: Array, default: () => [] },
  other: { type: String, default: 'kiwi', validator: (value, props) => value !== props.name },
  word: { type: String, default: 'fig', validator: (value) => /^[a-z]+$/i.test(value) }
})
</script>

<template>
  <p class="labelled">{{ name }} {{ shout }} {{ greeting }} {{ made.length }} {{ other }} {{ word }}</p>
</template>
