<script setup>
import { ref, shallowRef, computed, watch, watchEffect, reactive, readonly, shallowReactive, shallowReadonly, toRaw, markRaw, isRef, isReactive, isReadonly, isProxy, toRef, toRefs } from 'vue'
import TitledJs from './TitledJs.vue'
import MutatorJs from './MutatorJs.vue'

const state = reactive({ count: 0, items: [1, 2] })
const frozen = readonly(state)
const shallow = shallowReactive({ inner: { n: 0 }, label: 'a' })
const shallowFrozen = shallowReadonly({ inner: { n: 0 } })
const holder = ref(markRaw({ n: 0 }))
const refs = toRefs(state)
const name = ref('Dune')
const flags = [
  isReactive(state), isReadonly(state), isProxy(state),
  isReactive(frozen), isReadonly(frozen), isProxy(frozen),
  isReactive(shallow), isProxy({ a: 1 }), isReadonly(shallowFrozen),
  toRaw(state) === toRaw(frozen), reactive(holder.value) === holder.value,
  ref(name) === name
]
const base = ref(2)
const double = computed({
  get: () => base.value * 2,
  set: (value) => {
    base.value = Math.floor(value / 2)
  }
})
const listed = ref([1])
const old = listed.value
const chosen = computed(() => listed.value)
const seen = []
const runs = ref(0)

watchEffect(() => {
  listed.value.length
  seen.push('listed')
})
watchEffect(() => {
  chosen.value.length
  seen.push('chosen')
})
const model = reactive({ count: 1, inner: { n: 0 } })
const noticed = ref(0)
const paired = ref(0)
const alone = ref(0)

watch(model, (now, before) => {
  noticed.value += now === model && before === model ? 1 : 100
})
watch([model, base], (now) => {
  paired.value += now[0] === model ? 1 : 100
})
watch(shallow, () => {
  alone.value += 1
})

function modelCount() {
  model.count += 1
}

function modelDeep() {
  model.inner.n += 1
}

function setDouble() {
  double.value = 10
}

function swap() {
  listed.value = markRaw([9])
}

function touchOld() {
  old.push(2)
}

function count() {
  runs.value = seen.length
}

function bump() {
  state.count += 1
  state.items.push(state.items.length + 1)
}

function deep() {
  shallow.inner.n += 1
}

function frozenDeep() {
  shallowFrozen.inner.n += 1
}

function raw() {
  holder.value.n += 1
}

function top() {
  shallow.label += 'b'
}

function viaRef() {
  refs.count.value += 10
}

function writeFrozen() {
  frozen.count = 99
  frozen.items.push(0)
}

const blank = reactive({ given: undefined })
const label = toRef(blank, 'label')
const given = toRef(blank, 'given', 'fallback')

function pickLabel() {
  label.value = 'picked'
}

const nested = reactive({ child: { field: 0 } })
const fieldOne = JSON.stringify({ child: { field: 1 } })
const oneDeep = ref(0)
const twoDeep = ref(0)

watch(nested, () => {
  oneDeep.value += 1
}, { deep: 1 })
watch(nested, () => {
  twoDeep.value += 1
}, { deep: 2 })
const whole = ref('')

watchEffect(() => {
  whole.value = JSON.stringify(nested) === fieldOne ? 'True' : 'False'
})

function nestedField() {
  nested.child.field += 1
}

function nestedChild() {
  nested.child = { field: 0 }
}

const got = ref(0)
const onGot = () => {
  got.value += 1
}

watch(() => nested, onGot, { deep: true })
watch(() => nested.child, onGot, { deep: 1 })
watch(shallowRef(nested), onGot, { deep: true })
watch(ref(nested), onGot, { deep: true })
watch(computed(() => nested), onGot, { deep: true })
const one = { child: { n: 0 } }
const two = { child: { n: 0 } }
const longFirst = reactive({ via: { shared: one }, near: one })
const shortFirst = reactive({ near: two, via: { shared: two } })
const longCount = ref(0)
const shortCount = ref(0)

watch(longFirst, () => {
  longCount.value += 1
}, { deep: 3 })
watch(shortFirst, () => {
  shortCount.value += 1
}, { deep: 3 })

function nearChange() {
  longFirst.near.child.n += 1
  shortFirst.near.child.n += 1
}

const shared = { n: 1 }
const holding = reactive({ shared })
const same = [
  reactive(shared) === reactive(shared), holding.shared === reactive(shared),
  readonly(shared) === readonly(shared), readonly(holding) === readonly(holding),
  readonly(holding).shared === readonly(reactive(shared)), isReactive(readonly(holding).shared),
  shallowReactive(shared) === shallowReactive(shared), shallowReadonly(shared) === shallowReadonly(shared),
  readonly(shared) !== readonly(reactive(shared)), shallowReactive(shared) !== reactive(shared)
]
const kept = reactive({ value: 0 })
const holds = shallowReactive({ kept })
const held = ref(0)
const heldTwo = ref(0)
const heldGot = ref(0)

watch(holds, () => {
  held.value += 1
}, { deep: true })
watch(holds, () => {
  heldTwo.value += 1
}, { deep: 2 })
watch(() => holds, () => {
  heldGot.value += 1
}, { deep: true })

function keptChange() {
  kept.value += 1
}

const item = ref('pear')
const boxed = reactive({ child: { item } })
const rawBoxed = shallowReactive({ raw: { item } })
const boxedCount = ref(0)
const rawCount = ref(0)
const handedCount = ref(0)

watch(boxed, () => {
  boxedCount.value += 1
}, { deep: true })
watch(rawBoxed, () => {
  rawCount.value += 1
}, { deep: true })
watch(() => [item], () => {
  handedCount.value += 1
}, { deep: true })

function itemChange() {
  item.value = 'apple'
}

const firstDict = { child: { n: 0 } }
const secondDict = { child: { n: 0 } }
const shallowFirst = reactive({ a: shallowReactive(firstDict), b: reactive(firstDict) })
const deepFirst = reactive({ b: reactive(secondDict), a: shallowReactive(secondDict) })
const shallowCount = ref(0)
const deepCount = ref(0)

watch(shallowFirst, () => {
  shallowCount.value += 1
}, { deep: true })
watch(deepFirst, () => {
  deepCount.value += 1
}, { deep: true })

function viewsChange() {
  shallowFirst.b.child.n += 1
  deepFirst.b.child.n += 1
}

const native = shallowReactive({})
native.count = 0
const nativeList = shallowReactive([])
const nativeHits = ref(0)
const nativeDeep = ref(0)
const nativeListed = ref(0)

watch(native, () => {
  nativeHits.value += 1
}, { flush: 'sync' })
watch(native, () => {
  nativeDeep.value += 1
}, { deep: true })
watch(nativeList, () => {
  nativeListed.value += 1
})
const nativeSame = ref('')
const said = (flag) => (flag ? 'True' : 'False')

watch(nativeList, (now, before) => {
  nativeSame.value = `${said(now === nativeList)} ${said(before === nativeList)} ${said(isReactive(now))}`
})

function nativeChange() {
  native.count += 1
  nativeList.push(native.count)
}

const counted = reactive({ count: 0 })
const directOne = ref(0)
const listedOne = ref(0)
const listedTwo = ref(0)
const listedGetter = ref(0)

watch(counted, () => {
  directOne.value += 1
}, { deep: 1 })
watch([counted], () => {
  listedOne.value += 1
}, { deep: 1 })
watch([counted], () => {
  listedTwo.value += 1
}, { deep: 2 })
watch([() => counted], () => {
  listedGetter.value += 1
}, { deep: 2 })

function countedChange() {
  counted.count += 1
}

const innerChild = reactive({ label: 'pear' })
const locked = readonly(reactive({ child: innerChild }))

function lockedWrite() {
  locked.child.label = 'apple'
}

const computedFlags = [
  isReadonly(chosen), isReadonly(double), isReadonly(toRef(() => 1)),
  isProxy(chosen), isProxy(toRef(() => 1)), isProxy(name), isProxy(state), isProxy(frozen)
]
const layered = reactive({ child: { label: 'pear' } })
const shallowLayer = shallowReadonly(layered)
const layeredLabel = computed(() => shallowLayer.child.label)
const readLayer = readonly(shallowReactive({ child: { label: 'pear' } }))
const layerFlags = [
  isReactive(shallowLayer.child), isReadonly(shallowLayer.child),
  isReactive(readLayer.child), isReadonly(readLayer.child),
  isReactive(readLayer), shallowReadonly(layered) === shallowLayer
]

function layerChange() {
  layered.child.label = 'apple'
}

const original = ref('pear')
const row = reactive({ label: original })
const loose = ref('fig')
const flat = shallowReactive({ label: loose })
const looseLabel = toRef(flat, 'label')
const listedRef = ref('plum')
const listedLabel = toRef(reactive([listedRef]), 0)
const always = computed(() => 'kept')
const fixed = reactive({ label: always })

function writeThrough() {
  row.label = 'apple'
  looseLabel.value = 'kiwi'
  listedLabel.value = 'date'
  fixed.label = 'lost'
}

const level = ref(2)
const retain = (previous) => (level.value <= 3 ? level.value : previous)
const keptLevel = computed(retain)
const keptWritable = computed({ get: retain, set: () => {} })
const firstTime = computed((previous) => (previous === undefined ? 'none' : previous))

function raiseLevel() {
  level.value = 4
}

const rawJs = {}
rawJs.label = 'pear'
const jsState = reactive(rawJs)
const jsSame = jsState === reactive(rawJs)

function jsChange() {
  jsState.label = 'apple'
}

const refRows = reactive([ref('pear')])
const refPlain = { id: ref('fig') }
const storedChild = reactive({ n: 1 })
const stored = reactive({})
const storedRows = reactive([])
const storedFlat = shallowReactive({})
const storedShallow = shallowReactive({ n: 2 })
const storedSliced = reactive([undefined])

function store() {
  stored.child = storedChild
  Object.assign(stored, { again: storedChild })
  storedRows.push(storedChild)
  storedRows.push(...[storedChild])
  storedRows.splice(0, 0, storedChild)
  if (!('kept' in stored)) stored.kept = storedChild
  stored.flat = storedShallow
  storedFlat.child = storedChild
  storedSliced.splice(0, storedSliced.length, storedChild)
}

const labelRow = reactive({ label: ref('pear') })
const labelCounts = reactive([0, 0, 0])
const counting = (at) => () => {
  labelCounts[at] += 1
}

watch(labelRow, counting(0), { deep: false, flush: 'sync' })
watch(labelRow, counting(1), { deep: 1, flush: 'sync' })
watch(labelRow, counting(2), { deep: 2, flush: 'sync' })

function relabel() {
  labelRow.label = 'apple'
}

const firstJs = {}
firstJs.label = 'pear'
const mixed = reactive({ child: firstJs })
const secondJs = {}
secondJs.label = 'pear'
const assigned = reactive({})
assigned.child = reactive(secondJs)
const mixedLabels = computed(() => `${mixed.child.label} ${assigned.child.label} ${isReactive(mixed.child) ? 'True' : 'False'} ${isReadonly(readonly(mixed).child) ? 'True' : 'False'}`)

function mixedChange() {
  mixed.child.label = 'apple'
  assigned.child.label = 'apple'
}

const shallowNative = {}
shallowNative.label = 'pear'
const nativeChild = shallowReactive(shallowNative)
const jsParent = reactive({ child: nativeChild })
const jsHits = reactive([0, 0, 0])
const jsCounting = (at) => () => {
  jsHits[at] += 1
}

watch(jsParent, jsCounting(0), { deep: 1, flush: 'sync' })
watch(jsParent, jsCounting(1), { deep: 2, flush: 'sync' })
watch(jsParent, jsCounting(2), { deep: true, flush: 'sync' })

function nativeRelabel() {
  nativeChild.label = 'apple'
}

const updateRef = ref('pear')
const updated = reactive({ label: updateRef })

function updateLabel() {
  Object.assign(updated, { label: 'apple' })
}

const jsItemRaw = {}
jsItemRaw.label = 'pear'
const jsItem = ref(jsItemRaw)
const jsItemSummary = computed(() => jsItem.value.label)
const firstRaw = {}
firstRaw.label = 'pear'
const firstRef = ref(firstRaw)
const secondRaw = {}
secondRaw.label = 'fig'
const secondRef = ref(secondRaw)
const reassigned = reactive([0])
const countReassigned = () => {
  reassigned[0] += 1
}

watch(firstRef, countReassigned, { flush: 'sync' })
watch(secondRef, countReassigned, { flush: 'sync' })

function reassign() {
  firstRef.value = firstRef.value
  secondRef.value = secondRaw
}

const lockedRows = readonly(['pear', ['fig']])
const sliced = lockedRows.slice()
const copied = [...lockedRows]
sliced[0] = 'apple'
copied[0] = 'apple'
const sliceFlags = [Array.isArray(sliced) && !isProxy(sliced), isReadonly(sliced[1]), isReactive(reactive(['a', ['b']]).slice()), isReactive(reactive(['a', ['b']]).slice()[1])]

function storedFlags() {
  const held = toRaw(stored)
  const child = toRaw(storedChild)
  return [
    isReactive(held.child), held.again === child, toRaw(storedRows).every((one) => one === child),
    held.kept === child, held.flat === storedShallow, toRaw(storedFlat).child === storedChild,
    stored.child === storedChild, toRaw(storedSliced)[0] === child
  ]
}
</script>

<template>
  <p class="flags">{{ flags.map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
  <p class="state">{{ state.count }} {{ state.items.length }} {{ frozen.count }} {{ frozen.items.length }} {{ refs.count.value }}</p>
  <p class="shallow">{{ shallow.inner.n }} {{ shallow.label }} {{ shallowFrozen.inner.n }} {{ holder.n }}</p>
  <TitledJs v-model:title="name"></TitledJs>
  <p class="name">{{ name }}</p>
  <button @click="bump">bump</button>
  <button @click="deep">deep</button>
  <button @click="frozenDeep">frozen deep</button>
  <button @click="raw">raw</button>
  <button @click="top">top</button>
  <button @click="viaRef">via ref</button>
  <button @click="writeFrozen">write frozen</button>
  <p class="computed">{{ base }}/{{ double }}</p>
  <button @click="setDouble">set double</button>
  <p class="runs">{{ runs }}</p>
  <button @click="swap">swap</button>
  <button @click="touchOld">touch old</button>
  <button @click="count">count</button>
  <p class="watched">{{ noticed }} {{ paired }} {{ alone }}</p>
  <button @click="modelCount">model count</button>
  <button @click="modelDeep">model deep</button>
  <p class="to-ref">{{ label }} {{ given }} {{ blank.label }}</p>
  <button @click="pickLabel">pick label</button>
  <p class="depth">{{ oneDeep }}/{{ twoDeep }} {{ whole }}</p>
  <button @click="nestedField">nested field</button>
  <button @click="nestedChild">nested child</button>
  <p class="getter">{{ got }}</p>
  <p class="paths">{{ longCount }}/{{ shortCount }}</p>
  <button @click="nearChange">near change</button>
  <p class="same">{{ same.map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
  <p class="held">{{ held }}/{{ heldTwo }}/{{ heldGot }}</p>
  <button @click="keptChange">kept change</button>
  <p class="refs">{{ item }} {{ boxedCount }}/{{ rawCount }}/{{ handedCount }}</p>
  <button @click="itemChange">item change</button>
  <p class="views">{{ shallowCount }}/{{ deepCount }}</p>
  <button @click="viewsChange">views change</button>
  <p class="native">{{ native.count }} {{ nativeHits }}/{{ nativeDeep }}/{{ nativeListed }} {{ nativeSame }}</p>
  <button @click="nativeChange">native change</button>
  <p class="sources">{{ directOne }}/{{ listedOne }}/{{ listedTwo }}/{{ listedGetter }}</p>
  <button @click="countedChange">counted change</button>
  <p class="locked">{{ isReadonly(locked.child) ? 'True' : 'False' }} {{ isReactive(locked.child) ? 'True' : 'False' }} {{ locked.child.label }}</p>
  <button @click="lockedWrite">locked write</button>
  <p class="computed-flags">{{ computedFlags.map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
  <p class="layers">{{ layeredLabel }} {{ layerFlags.map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
  <button @click="layerChange">layer change</button>
  <p class="through">{{ row.label }} {{ original }} {{ looseLabel }} {{ loose }} {{ listedLabel }} {{ listedRef }} {{ fixed.label }} {{ isRef(flat.label) ? 'True' : 'False' }}</p>
  <button @click="writeThrough">write through</button>
  <p class="previous">{{ keptLevel }} {{ keptWritable }} {{ firstTime }}</p>
  <button @click="raiseLevel">raise level</button>
  <p class="js-state">{{ jsSame ? 'True' : 'False' }} {{ jsState.label }} {{ jsState.label }} {{ isReactive(jsState) ? 'True' : 'False' }}</p>
  <button @click="jsChange">js change</button>
  <p class="shown">{{ refRows[0] }} {{ refPlain.id }} <span v-text="refRows[0]"></span></p>
  <p class="stored">{{ storedFlags().map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
  <button @click="store">store</button>
  <p class="unwrapped">{{ labelRow.label }}:{{ labelCounts[0] }}/{{ labelCounts[1] }}/{{ labelCounts[2] }}</p>
  <button @click="relabel">relabel</button>
  <p class="mixed">{{ mixedLabels }}</p>
  <button @click="mixedChange">mixed change</button>
  <p class="js-watched">{{ jsParent.child.label }}:{{ jsHits[0] }}/{{ jsHits[1] }}/{{ jsHits[2] }}</p>
  <button @click="nativeRelabel">native relabel</button>
  <p class="updated">{{ updateRef }} {{ updated.label }} {{ isRef(toRaw(updated).label) ? 'True' : 'False' }}</p>
  <button @click="updateLabel">update label</button>
  <p class="js-item">{{ isReactive(jsItem) ? 'True' : 'False' }}:{{ jsItemSummary }}</p>
  <MutatorJs :item="jsItem" />
  <p class="reassigned">{{ isReactive(firstRef) ? 'True' : 'False' }} {{ isReactive(secondRef) ? 'True' : 'False' }} {{ reassigned[0] }}</p>
  <button @click="reassign">reassign</button>
  <p class="sliced">{{ lockedRows[0] }}/{{ sliced[0] }}/{{ copied[0] }} {{ sliceFlags.map((one) => (one ? 'True' : 'False')).join(', ') }}</p>
</template>
