<script setup lang="py">
from browser import window
from vue import ref

message = ref("Hello World!")


def reverse_message():
    message.value = message.value[::-1]


def notify():
    window.alert("navigation was prevented.")
</script>

<template>
  <h1>{{ message }}</h1>
  <button @click="reverse_message">Reverse Message</button>
  <button @click="message += '!'">Append "!"</button>
  <a href="https://vuejs.org" @click.prevent="notify">
    A link with e.preventDefault()
  </a>
</template>

<style>
button, a {
  display: block;
  margin-bottom: 1em;
}
</style>
