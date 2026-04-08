<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RefreshCw, Tv } from 'lucide-vue-next'
import GameCard from '../components/GameCard.vue'
import PageHeader from '../components/PageHeader.vue'
import EmptyState from '../components/EmptyState.vue'
import { getTodayGames } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { GameSummary } from '../types/nba'

const loading = ref(true)
const error = ref('')
const games = ref<GameSummary[]>([])
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)
const filter = ref<'all' | 'live' | 'final' | 'upcoming'>('all')

const filteredGames = computed(() => {
  switch (filter.value) {
    case 'live': return games.value.filter(g => g.isLive)
    case 'final': return games.value.filter(g => g.isFinal)
    case 'upcoming': return games.value.filter(g => !g.isLive && !g.isFinal)
    default: return games.value
  }
})

const liveCount = computed(() => games.value.filter(g => g.isLive).length)
const finalCount = computed(() => games.value.filter(g => g.isFinal).length)
const upcomingCount = computed(() => games.value.filter(g => !g.isLive && !g.isFinal).length)

const filters = computed(() => [
  { key: 'all' as const, label: 'All', count: games.value.length },
  { key: 'live' as const, label: 'Live', count: liveCount.value },
  { key: 'final' as const, label: 'Final', count: finalCount.value },
  { key: 'upcoming' as const, label: 'Upcoming', count: upcomingCount.value },
])

async function load() {
  loading.value = true
  error.value = ''
  try {
    games.value = await getTodayGames()
    favoriteCodes.value = readPreferences().favoriteTeamCodes
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load scores'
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
      <PageHeader title="Scores" description="Today's NBA games">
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

      <!-- Filters -->
      <div class="flex gap-2">
        <button
          v-for="f in filters"
          :key="f.key"
          class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
          :style="{
            background: filter === f.key ? 'var(--app-accent)' : 'transparent',
            color: filter === f.key ? 'var(--app-accent-foreground)' : 'var(--app-muted)',
          }"
          @click="filter = f.key"
        >
          {{ f.label }}
          <span
            v-if="f.count > 0"
            class="ml-1 text-xs opacity-75"
          >
            {{ f.count }}
          </span>
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col gap-3">
        <div
          v-for="i in 4"
          :key="i"
          class="h-[140px] animate-pulse rounded-xl"
          style="background: var(--app-surface)"
        />
      </div>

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
        v-else-if="filteredGames.length === 0"
        title="No games found"
        :message="filter !== 'all' ? 'Try a different filter' : 'No games scheduled for today'"
      >
        <template #icon>
          <Tv class="h-7 w-7" style="color: var(--app-accent)" />
        </template>
      </EmptyState>

      <!-- Games grid -->
      <div v-else class="grid gap-3 md:grid-cols-2">
        <GameCard
          v-for="game in filteredGames"
          :key="game.id"
          :game="game"
          :favorite-team-codes="favoriteCodes"
          @toggle-favorite="onToggleFavorite"
        />
      </div>
    </div>
  </div>
</template>
