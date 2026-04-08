<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Star, Search } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'
import EmptyState from '../components/EmptyState.vue'
import { getStandings } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { StandingsEntry, TeamSummary } from '../types/nba'

const loading = ref(true)
const error = ref('')
const teams = ref<TeamSummary[]>([])
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)
const search = ref('')
const conferenceFilter = ref<'all' | 'East' | 'West'>('all')

const filteredTeams = computed(() => {
  let result = teams.value
  if (conferenceFilter.value !== 'all') {
    result = result.filter(t => t.conference === conferenceFilter.value)
  }
  if (search.value.trim()) {
    const q = search.value.toLowerCase()
    result = result.filter(t =>
      t.fullName.toLowerCase().includes(q) ||
      t.code.toLowerCase().includes(q) ||
      t.city.toLowerCase().includes(q)
    )
  }
  return result
})

const favoriteTeams = computed(() =>
  teams.value.filter(t => favoriteCodes.value.includes(t.code))
)

function isFav(code: string) {
  return favoriteCodes.value.includes(code)
}

function toggle(team: TeamSummary) {
  favoriteCodes.value = toggleFavoriteTeam(team.id, team.code).favoriteTeamCodes
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    const standings = await getStandings()
    teams.value = standings.map((entry: StandingsEntry) => ({
      ...entry.team,
      wins: entry.wins,
      losses: entry.losses,
      rank: entry.rank,
      conference: entry.conference,
    }))
    favoriteCodes.value = readPreferences().favoriteTeamCodes
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load teams'
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader title="Teams" description="All 30 NBA teams" />

      <!-- Search + filter bar -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div
          class="flex flex-1 items-center gap-2 rounded-lg border px-3 py-2"
          style="background: var(--app-surface); border-color: var(--app-border)"
        >
          <Search class="h-4 w-4 flex-shrink-0" style="color: var(--app-muted)" />
          <input
            v-model="search"
            type="text"
            placeholder="Search teams..."
            class="w-full bg-transparent text-sm outline-none"
            style="color: var(--app-foreground)"
          />
        </div>

        <div class="flex gap-1 rounded-lg p-1" style="background: var(--app-surface)">
          <button
            v-for="opt in [{ key: 'all', label: 'All' }, { key: 'East', label: 'East' }, { key: 'West', label: 'West' }] as const"
            :key="opt.key"
            class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
            :style="{
              background: conferenceFilter === opt.key ? 'var(--app-accent)' : 'transparent',
              color: conferenceFilter === opt.key ? 'var(--app-accent-foreground)' : 'var(--app-muted)',
            }"
            @click="conferenceFilter = opt.key"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Favorites section -->
      <section v-if="favoriteTeams.length > 0 && !search">
        <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">
          Favorites
        </h2>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="team in favoriteTeams"
            :key="team.id"
            class="group flex items-center justify-between rounded-xl border p-4 transition-all hover:shadow-md"
            style="background: var(--app-surface); border-color: var(--app-accent)"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
                  {{ team.code }}
                </span>
                <span class="text-sm font-semibold" style="color: var(--app-foreground)">
                  {{ team.fullName }}
                </span>
              </div>
              <p class="mt-0.5 text-xs" style="color: var(--app-muted)">
                {{ team.conference }} · {{ team.division }}
                <span v-if="team.wins != null"> · {{ team.wins }}-{{ team.losses }}</span>
              </p>
            </div>
            <button
              class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[var(--app-background)]"
              @click="toggle(team)"
            >
              <Star class="h-4 w-4" fill="currentColor" style="color: var(--app-accent)" />
            </button>
          </div>
        </div>
      </section>

      <!-- Loading -->
      <div v-if="loading" class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="i in 6"
          :key="i"
          class="h-[72px] animate-pulse rounded-xl"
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
        v-else-if="filteredTeams.length === 0"
        title="No teams found"
        :message="search ? 'Try a different search' : 'No teams available'"
      />

      <!-- All teams grid -->
      <section v-else>
        <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">
          {{ conferenceFilter === 'all' ? 'All Teams' : `${conferenceFilter}ern Conference` }}
        </h2>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="team in filteredTeams"
            :key="team.id"
            class="group flex items-center justify-between rounded-xl border p-4 transition-all hover:shadow-md"
            style="background: var(--app-surface); border-color: var(--app-border)"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
                  {{ team.code }}
                </span>
                <span class="text-sm font-semibold" style="color: var(--app-foreground)">
                  {{ team.fullName }}
                </span>
              </div>
              <p class="mt-0.5 text-xs" style="color: var(--app-muted)">
                {{ team.conference }} · {{ team.division }}
                <span v-if="team.wins != null"> · {{ team.wins }}-{{ team.losses }}</span>
              </p>
            </div>
            <button
              class="flex h-8 w-8 items-center justify-center rounded-lg opacity-0 transition-all group-hover:opacity-100 hover:bg-[var(--app-background)]"
              :class="{ '!opacity-100': isFav(team.code) }"
              @click="toggle(team)"
            >
              <Star
                class="h-4 w-4"
                :fill="isFav(team.code) ? 'currentColor' : 'none'"
                style="color: var(--app-accent)"
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
