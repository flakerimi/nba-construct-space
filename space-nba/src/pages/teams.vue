<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Star, Search, Users, Trophy } from 'lucide-vue-next'
import { Card, Badge, Button, Input, Empty, ToggleGroup } from '@construct-space/ui'
import { getStandings } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { StandingsEntry, TeamSummary } from '../types/nba'

const loading = ref(true)
const error = ref('')
const teams = ref<TeamSummary[]>([])
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)
const search = ref('')
const conferenceFilter = ref('all')

const filterOptions = [
  { value: 'all', label: 'All' },
  { value: 'East', label: 'East' },
  { value: 'West', label: 'West' },
]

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

      <!-- Intro card -->
      <Card variant="muted">
        <template #header>
          <div class="flex items-start gap-3">
            <Users class="size-5 mt-0.5 shrink-0" style="color: var(--app-muted)" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal leading-tight after:content-['.'] after:text-[var(--app-accent)]" style="color: var(--app-foreground)">
                Teams
              </h3>
              <p class="text-sm mt-0.5" style="color: var(--app-muted)">All 30 NBA teams with standings and favorites.</p>
            </div>
          </div>
        </template>
        <template #accessory>
          <Badge :label="`${teams.length} teams`" size="xs" color="info" />
        </template>
      </Card>

      <!-- Search + filter bar -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div class="flex-1">
          <Input
            v-model="search"
            size="sm"
            placeholder="Search teams..."
          >
            <template #leading>
              <Search class="size-4 shrink-0" style="color: var(--app-muted)" />
            </template>
          </Input>
        </div>

        <ToggleGroup
          v-model="conferenceFilter"
          :options="filterOptions"
          size="sm"
        />
      </div>

      <!-- Favorites section -->
      <section v-if="favoriteTeams.length > 0 && !search">
        <p class="text-[11px] tracking-[0.12em] uppercase font-medium mb-3" style="color: var(--app-muted)">
          Favorites
        </p>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Card
            v-for="team in favoriteTeams"
            :key="team.id"
            interactive
            hoverable
          >
            <div class="flex items-center justify-between">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
                    {{ team.code }}
                  </span>
                  <span class="text-sm font-semibold" style="color: var(--app-foreground)">
                    {{ team.fullName }}
                  </span>
                </div>
                <div class="mt-1 flex items-center gap-2">
                  <Badge :label="team.conference" size="xs" />
                  <span class="text-xs" style="color: var(--app-muted)">{{ team.division }}</span>
                  <Badge
                    v-if="team.wins != null"
                    :label="`${team.wins}-${team.losses}`"
                    size="xs"
                    color="neutral"
                  />
                </div>
              </div>
              <Button
                variant="ghost"
                size="xs"
                icon="lucide:star"
                title="Remove from favorites"
                :style="{ color: 'var(--app-accent)' }"
                @click="toggle(team)"
              />
            </div>
          </Card>
        </div>
      </section>

      <!-- Empty state -->
      <Card v-if="!loading && filteredTeams.length === 0">
        <Empty
          icon="i-lucide-search"
          title="No teams found"
          :description="search ? 'Try a different search term.' : 'No teams available.'"
        />
      </Card>

      <!-- All teams grid -->
      <section v-else-if="filteredTeams.length > 0">
        <p class="text-[11px] tracking-[0.12em] uppercase font-medium mb-3" style="color: var(--app-muted)">
          {{ conferenceFilter === 'all' ? 'All Teams' : `${conferenceFilter}ern Conference` }}
        </p>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Card
            v-for="team in filteredTeams"
            :key="team.id"
            interactive
            hoverable
          >
            <div class="flex items-center justify-between">
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
                    {{ team.code }}
                  </span>
                  <span class="text-sm font-semibold" style="color: var(--app-foreground)">
                    {{ team.fullName }}
                  </span>
                </div>
                <div class="mt-1 flex items-center gap-2">
                  <Badge :label="team.conference" size="xs" />
                  <span class="text-xs" style="color: var(--app-muted)">{{ team.division }}</span>
                  <Badge
                    v-if="team.wins != null"
                    :label="`${team.wins}-${team.losses}`"
                    size="xs"
                    color="neutral"
                  />
                </div>
              </div>
              <Button
                variant="ghost"
                size="xs"
                :icon="isFav(team.code) ? 'lucide:star' : 'lucide:star'"
                :title="isFav(team.code) ? 'Remove from favorites' : 'Add to favorites'"
                :style="{ color: 'var(--app-accent)', opacity: isFav(team.code) ? 1 : 0.3 }"
                @click="toggle(team)"
              />
            </div>
          </Card>
        </div>
      </section>
    </div>
  </div>
</template>
