<script setup lang="py">
from browser import window
from javascript import Date
from vue import ref, computed


def pad(n):
    s = str(n)
    return f"0{s}" if len(s) < 2 else s


def date_to_string(date):
    return f"{date.getFullYear()}-{pad(date.getMonth() + 1)}-{pad(date.getDate())}"


def string_to_date(text):
    y, m, d = text.split("-")
    return Date.new(int(y), int(m) - 1, int(d))


flight_type = ref("one-way flight")
departure_date = ref(date_to_string(Date.new()))
return_date = ref(departure_date.value)

is_return = computed(lambda: flight_type.value == "return flight")
can_book = computed(
    lambda: not is_return.value
    or string_to_date(return_date.value).getTime() > string_to_date(departure_date.value).getTime()
)


def book():
    if is_return.value:
        window.alert(f"You have booked a return flight leaving on {departure_date.value} and returning on {return_date.value}.")
    else:
        window.alert(f"You have booked a one-way flight leaving on {departure_date.value}.")
</script>

<template>
  <select v-model="flight_type">
    <option value="one-way flight">One-way Flight</option>
    <option value="return flight">Return Flight</option>
  </select>

  <input type="date" v-model="departure_date">
  <input type="date" v-model="return_date" :disabled="not is_return">

  <button :disabled="not can_book" @click="book">Book</button>

  <p>{{ '' if can_book else 'Return date must be after departure date.' }}</p>
</template>

<style>
select,
input,
button {
  display: block;
  margin: 0.5em 0;
  font-size: 15px;
}

input[disabled] {
  color: #999;
}

p {
  color: red;
}
</style>
