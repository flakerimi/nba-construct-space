<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import StandingsTable from '../components/StandingsTable.vue'
import PageHeader from '../components/PageHeader.vue'
import EmptyState from '../components/EmptyState.vue'
import { getStandings } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { StandingsEntry } from '../types/nba'

const loading = ref(true)
const error = ref('')
const allStandings = ref<StandingsEntry[]>([])
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)
const conference = ref<'East' | 'West'>('East')

const filteredStandings = computed(() =>
  allStandings.value.filter(e => e.conference === conference.value)
)

async function load() {
  loading.value = true
  error.value = ''
  try {
    allStandings.value = await getStandings()
    favoriteCodes.value = readPreferences().favoriteTeamCodes
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load standings'
  } finally {
    loading.value = false
  }
}

function onToggleFavorite(teamId: string, teamCode: string) {
  favoriteCodes.value = toggleFavoriteTeam(teamId, teamCode).favoriteTeamCodes
}

onMounted(load)
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader title="Standings" description="Conference rankings">
        <template #actions>
          <button
            class="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-[var(--app-surface)]"
            style="border-color: var(--app-border); color: var(--app-foreground)"
            @click="load"
          >
            <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': loading }" />
            Refresh
          </button>
        </template>
      </PageHeader>

      <!-- Conference tabs -->
      <div class="flex gap-1 rounded-lg p-1" style="background: var(--app-surface)">
        <button
          v-for="conf in ['East', 'West'] as const"
          :key="conf"
          class="flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors"
          :style="{
            background: conference === conf ? 'var(--app-accent)' : 'transparent',
            color: conference === conf ? 'var(--app-accent-foreground)' : 'var(--app-muted)',
          }"
          @click="conference = conf"
        >
          {{ conf }}ern Conference
        </button>
      </div>

      <!-- Loading -->
      <div
        v-if="loading"
        class="h-[400px] animate-pulse rounded-xl"
        style="background: var(--app-surface)"
      />

      <!-- Error -->
      <div
        v-else-if="error"
        class="rounded-xl border p-4 text-center text-sm"
        style="border-color: var(--app-border); color: #ef4444"
      >
        {{ error }}
      </div>

      <!-- Empty -->
      <EmptyState
        v-else-if="filteredStandings.length === 0"
        title="No standings available"
        message="Standings data is not available right now"
      />

      <!-- Table -->
      <div
        v-else
        class="overflow-hidden rounded-xl border"
        style="background: var(--app-surface); border-color: var(--app-border)"
      >
        <StandingsTable
          :entries="filteredStandings"
          :favorite-team-codes="favoriteCodes"
          @toggle-favorite="onToggleFavorite"
        />
      </div>
    </div>
  </div>
</template>
