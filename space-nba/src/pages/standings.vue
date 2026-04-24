<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RefreshCw, Trophy } from 'lucide-vue-next'
import { Card, Badge, Button, Empty, Tabs, Tab } from '@construct-space/ui'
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

function isFav(code: string) {
  return favoriteCodes.value.includes(code)
}

onMounted(load)
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-5xl flex-col gap-6">

      <!-- Intro card -->
      <Card variant="muted">
        <template #header>
          <div class="flex items-start gap-3">
            <Trophy class="size-5 mt-0.5 shrink-0" style="color: var(--app-muted)" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal leading-tight after:content-['.'] after:text-[var(--app-accent)]" style="color: var(--app-foreground)">
                Standings
              </h3>
              <p class="text-sm mt-0.5" style="color: var(--app-muted)">Conference rankings updated daily.</p>
            </div>
          </div>
        </template>
        <template #accessory>
          <Button size="xs" label="Refresh" @click="load">
            <template #leading>
              <RefreshCw class="size-3.5" :class="{ 'animate-spin': loading }" />
            </template>
          </Button>
        </template>
      </Card>

      <!-- Conference tabs -->
      <Tabs v-model="conference" size="sm">
        <Tab value="East" label="Eastern Conference" />
        <Tab value="West" label="Western Conference" />
      </Tabs>

      <!-- Loading -->
      <div
        v-if="loading"
        class="h-[400px] animate-pulse rounded-xl"
        style="background: var(--app-surface)"
      />

      <!-- Error -->
      <Card v-else-if="error">
        <p class="text-center text-sm" style="color: #ef4444">{{ error }}</p>
      </Card>

      <!-- Empty -->
      <Card v-else-if="filteredStandings.length === 0">
        <Empty
          icon="i-lucide-trophy"
          title="No standings available"
          description="Standings data is not available right now."
        />
      </Card>

      <!-- Table -->
      <Card v-else>
        <div class="-mx-5 -my-5 overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b" style="border-color: var(--app-border)">
                <th class="text-left text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">#</th>
                <th class="text-left text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">Team</th>
                <th class="text-center text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">W</th>
                <th class="text-center text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">L</th>
                <th class="text-center text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">PCT</th>
                <th class="text-center text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">GB</th>
                <th class="text-center text-[10px] tracking-[0.08em] uppercase font-medium px-4 py-2.5" style="color: var(--app-muted)">STRK</th>
                <th class="w-8 px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="entry in filteredStandings"
                :key="entry.team.id"
                class="border-t transition-colors hover:bg-[var(--app-background)]"
                style="border-color: var(--app-border)"
              >
                <td class="px-4 py-2.5 font-medium" style="color: var(--app-muted)">{{ entry.rank }}</td>
                <td class="px-4 py-2.5">
                  <div class="flex items-center gap-2">
                    <Badge :label="entry.team.code" size="xs" color="primary" />
                    <span class="font-medium" style="color: var(--app-foreground)">{{ entry.team.fullName }}</span>
                  </div>
                </td>
                <td class="px-4 py-2.5 text-center font-semibold tabular-nums" style="color: var(--app-foreground)">{{ entry.wins }}</td>
                <td class="px-4 py-2.5 text-center tabular-nums" style="color: var(--app-muted)">{{ entry.losses }}</td>
                <td class="px-4 py-2.5 text-center tabular-nums" style="color: var(--app-foreground)">{{ entry.pct.toFixed(3) }}</td>
                <td class="px-4 py-2.5 text-center tabular-nums" style="color: var(--app-muted)">{{ entry.gamesBack != null ? entry.gamesBack : '—' }}</td>
                <td class="px-4 py-2.5 text-center text-xs" style="color: var(--app-muted)">{{ entry.streak ?? '—' }}</td>
                <td class="px-4 py-2.5">
                  <Button
                    variant="ghost"
                    size="xs"
                    icon="lucide:star"
                    title="Toggle favorite"
                    :style="{ color: 'var(--app-accent)', opacity: isFav(entry.team.code) ? 1 : 0.3 }"
                    @click="onToggleFavorite(entry.team.id, entry.team.code)"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  </div>
</template>
