<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RefreshCw, Tv } from 'lucide-vue-next'
import { Button, Card, Badge, Alert, Skeleton, Empty, ToggleGroup } from '@construct-space/ui'
import GameCard from '../components/GameCard.vue'
import { getTodayGames } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { GameSummary } from '../types/nba'

const loading = ref(true)
const error = ref('')
const games = ref<GameSummary[]>([])
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)
const filter = ref<string>('all')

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

const filterOptions = computed(() => [
  { value: 'all', label: `All (${games.value.length})` },
  { value: 'live', label: `Live (${liveCount.value})` },
  { value: 'final', label: `Final (${finalCount.value})` },
  { value: 'upcoming', label: `Upcoming (${upcomingCount.value})` },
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
  <div class="p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-5xl flex-col gap-4">

      <!-- Intro Card -->
      <Card variant="muted">
        <template #header>
          <div class="flex items-start gap-3">
            <Tv class="size-5 shrink-0" style="color: var(--app-muted)" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal leading-tight after:content-['.'] after:text-[var(--app-accent)]" style="color: var(--app-foreground)">Scores</h3>
              <p class="text-sm mt-0.5" style="color: var(--app-muted)">Today's NBA games</p>
            </div>
          </div>
        </template>
        <template #accessory>
          <Button size="xs" label="Refresh" :disabled="loading" @click="load">
            <template #leading>
              <RefreshCw class="size-3.5" :class="{ 'animate-spin': loading }" />
            </template>
          </Button>
        </template>
      </Card>

      <!-- Filters -->
      <ToggleGroup
        v-model="filter"
        :options="filterOptions"
        size="sm"
      />

      <!-- Loading -->
      <div v-if="loading" class="flex flex-col gap-3">
        <Card v-for="i in 4" :key="i" variant="outline">
          <Skeleton height="120px" />
        </Card>
      </div>

      <!-- Error -->
      <Alert
        v-else-if="error"
        color="error"
        icon="lucide:alert-triangle"
        title="Failed to load scores"
        :description="error"
      />

      <!-- Empty -->
      <Card v-else-if="filteredGames.length === 0">
        <Empty
          icon="i-lucide-tv"
          title="No games found"
          :description="filter !== 'all' ? 'Try a different filter' : 'No games scheduled for today'"
        />
      </Card>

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
