<template>
  <ClientOnly>
    <Desktop
      :available-doctypes="availableDoctypes"
      :route-adapter="routeAdapter"
      @load-records="handleLoadRecords"
      @load-record="handleLoadRecord"
      @action="handleAction"
    />
    <template #fallback>
      <div class="loading"><p>Loading…</p></div>
    </template>
  </ClientOnly>
</template>

<script setup lang="ts">
import {
  Desktop,
  type LoadRecordsEventPayload,
  type LoadRecordEventPayload,
  type ActionEventPayload,
} from '@stonecrop/desktop'
import { useStonecrop } from '@stonecrop/stonecrop'
import { usePokemonAdapter } from '~/composables/usePokemonAdapter'
import { doctypeMap } from '~/composables/useDoctypes'

const routeAdapter = usePokemonAdapter()
const { stonecrop } = useStonecrop()
const availableDoctypes = computed(() => Array.from(doctypeMap.keys()))

// Use $fetch against nuxt-graphql-middleware server routes
// These are safe to call anywhere — not restricted to <script setup>
const BASE = '/api/graphql_middleware/query'

async function handleLoadRecords(payload: LoadRecordsEventPayload) {
  if (!stonecrop.value) return
  const slug = payload.doctype

  try {
    let records: any[] = []

    if (slug === 'pokemon') {
      const res = await $fetch<{ data: { pokemon: any[] } }>(`${BASE}/Pokemons`)
      records = res.data?.pokemon ?? []
    } else if (slug === 'type') {
      const res = await $fetch<{ data: { type: any[] } }>(`${BASE}/Types`)
      records = res.data?.type ?? []
    }

    for (const record of records) {
      const id = String(record.id)
      if (id) stonecrop.value.addRecord(slug, id, record)
    }
  } catch (e) {
    console.error('Failed to load records:', e)
  }
}

async function handleLoadRecord(payload: LoadRecordEventPayload) {
  if (!stonecrop.value || payload.recordId.startsWith('new-')) return
  const { doctype: slug, recordId } = payload

  try {
    let record: any = null

    if (slug === 'pokemon') {
      const res = await $fetch<{ data: { pokemon: any } }>(
        `${BASE}/Pokemon?variables=${encodeURIComponent(JSON.stringify({ code: recordId }))}`
      )
      record = res.data?.pokemon
    } else if (slug === 'type') {
      const res = await $fetch<{ data: { type: any } }>(
        `${BASE}/Type?variables=${encodeURIComponent(JSON.stringify({ code: recordId }))}`
      )
      record = res.data?.type
    }

    if (record) stonecrop.value.addRecord(slug, recordId, record)
  } catch (e) {
    console.error('Failed to load record:', e)
  }
}

async function handleAction(_payload: ActionEventPayload) {
  // Pokemon API is read-only
}
</script>

<style scoped>
.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
}
</style>
