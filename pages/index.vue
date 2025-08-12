<template>
  <main class="container">
    <h1>Nuxt 3 Debugging Sandbox</h1>

    <section>
      <h2>Client-side</h2>
      <p>
        Counter: <strong>{{ count }}</strong>
      </p>
      <div class="buttons">
        <button @click="incrementWithBreakpoint">Increment (client debugger)</button>
        <button @click="pauseNow">Pause now (client debugger)</button>
      </div>
      <p class="hint">Hint: set breakpoints in this file or rely on the <code>debugger</code> statements.</p>
    </section>

    <section>
      <h2>Server-side</h2>
      <div class="buttons">
        <button @click="callServer">Call /api/debug (server debugger)</button>
      </div>
      <pre v-if="serverResult">{{ serverResult }}</pre>
      <p class="hint">This calls a server route that contains a <code>debugger</code> statement.</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'

const count = ref<number>(0)
const serverResult = ref<string>('')

onMounted(() => {
  const mountTime = new Date().toISOString()
  // Pause when the page mounts to inspect variables
  debugger
  // eslint-disable-next-line no-console
  console.log('Mounted at', mountTime)
})

function incrementWithBreakpoint() {
  const next = count.value + 1
  debugger
  count.value = next
}

function pauseNow() {
  const snapshot = { count: count.value, time: Date.now() }
  debugger
  alert(`Paused just before this alert. Snapshot: ${JSON.stringify(snapshot)}`)
}

async function callServer() {
  try {
    const { data } = await useFetch('/api/debug', { method: 'GET' })
    serverResult.value = JSON.stringify(data.value, null, 2)
  } catch (error) {
    serverResult.value = `Error: ${(error as Error).message}`
  }
}
</script>

<style scoped>
.container {
  max-width: 720px;
  margin: 40px auto;
  padding: 16px;
  line-height: 1.6;
}
.buttons {
  display: flex;
  gap: 12px;
  margin: 8px 0 12px;
}
button {
  padding: 8px 12px;
}
.hint {
  color: #666;
  font-size: 14px;
}
</style>


