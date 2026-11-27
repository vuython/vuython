<script setup lang="py">
from vue import ref, computed

props = define_props({"data": list, "columns": list, "filter_key": str})

sort_key = ref("")
sort_orders = ref({key: 1 for key in props.columns})


def filtered():
    data = list(props.data)
    filter_key = props.filter_key
    if filter_key:
        filter_key = filter_key.lower()
        data = [row for row in data if any(filter_key in str(value).lower() for value in row.values())]
    key = sort_key.value
    if key:
        data = sorted(data, key=lambda row: row[key], reverse=sort_orders.value[key] < 0)
    return data


filtered_data = computed(filtered)


def sort_by(key):
    sort_key.value = key
    sort_orders.value[key] *= -1


def capitalize(text):
    return text[:1].upper() + text[1:]
</script>

<template>
  {% if filtered_data %}<table>
    <thead>
      <tr>
        {% for key in columns %}<th @click="sort_by(key)" :class="{'active': sort_key == key}">
          {{ capitalize(key) }}
          <span class="arrow" :class="'asc' if sort_orders[key] > 0 else 'dsc'">
          </span>
        </th>{% endfor %}
      </tr>
    </thead>
    <tbody>
      {% for entry in filtered_data %}<tr>
        {% for key in columns %}<td>
          {{ entry[key] }}
        </td>{% endfor %}
      </tr>{% endfor %}
    </tbody>
  </table>
  {% else %}<p>No matches found.</p>{% endif %}
</template>

<style>
table {
  border: 2px solid #42b983;
  border-radius: 3px;
  background-color: #fff;
}

th {
  background-color: #42b983;
  color: rgba(255, 255, 255, 0.66);
  cursor: pointer;
  user-select: none;
}

td {
  background-color: #f9f9f9;
}

th,
td {
  min-width: 120px;
  padding: 10px 20px;
}

th.active {
  color: #fff;
}

th.active .arrow {
  opacity: 1;
}

.arrow {
  display: inline-block;
  vertical-align: middle;
  width: 0;
  height: 0;
  margin-left: 5px;
  opacity: 0.66;
}

.arrow.asc {
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-bottom: 4px solid #fff;
}

.arrow.dsc {
  border-left: 4px solid transparent;
  border-right: 4px solid transparent;
  border-top: 4px solid #fff;
}
</style>
