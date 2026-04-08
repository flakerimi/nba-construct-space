<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RefreshCw, Trophy, Zap, Calendar, Star } from 'lucide-vue-next'
import GameCard from '../components/GameCard.vue'
import LiveIndicator from '../components/LiveIndicator.vue'
import PageHeader from '../components/PageHeader.vue'
import EmptyState from '../components/EmptyState.vue'
import { getHomeDashboardData } from '../services/nba/provider'
import { readPreferences, toggleFavoriteTeam } from '../services/nba/preferences'
import type { HomeDashboardData } from '../types/nba'

const loading = ref(true)
const error = ref('')
const dashboard = ref<HomeDashboardData | null>(null)
const favoriteCodes = ref<string[]>(readPreferences().favoriteTeamCodes)

const liveGames = computed(() => dashboard.value?.liveGames ?? [])
const favoriteGames = computed(() => dashboard.value?.favoriteGames ?? [])
const upcomingGames = computed(() => dashboard.value?.upcomingGames ?? [])
const standings = computed(() => dashboard.value?.standings ?? [])

const topStandings = computed(() => standings.value.slice(0, 5))

async function load() {
  loading.value = true
  error.value = ''
  try {
    dashboard.value = await getHomeDashboardData()
    favoriteCodes.value = readPreferences().favoriteTeamCodes
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Unable to load NBA dashboard.'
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
    <div class="mx-auto flex max-w-7xl flex-col gap-6">
      <!-- Header -->
      <PageHeader title="NBA Dashboard" :description="dashboard?.generatedAt ? `Updated ${new Date(dashboard.generatedAt).toLocaleTimeString()}` : 'Loading...'">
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

      <!-- Loading skeleton -->
      <template v-if="loading">
        <div class="grid gap-4 md:grid-cols-3">
          <div
            v-for="i in 3"
            :key="i"
            class="h-32 animate-pulse rounded-xl"
            style="background: var(--app-surface)"
          />
        </div>
      </template>

      <!-- Error -->
      <div
        v-else-if="error"
        class="rounded-xl border p-6 text-center"
        style="border-color: var(--app-border); background: var(--app-surface)"
      >
        <p class="text-sm" style="color: #ef4444">{{ error }}</p>
        <button
          class="mt-3 rounded-lg px-4 py-2 text-sm font-medium"
          style="background: var(--app-accent); color: var(--app-accent-foreground)"
          @click="load"
        >
          Retry
        </button>
      </div>

      <!-- Dashboard content -->
      <template v-else>
        <!-- Stats row -->
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            class="flex items-center gap-3 rounded-xl border p-4"
            style="background: var(--app-surface); border-color: var(--app-border)"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              style="background: color-mix(in srgb, #ef4444 12%, transparent)"
            >
              <Zap class="h-5 w-5" style="color: #ef4444" />
            </div>
            <div>
              <p class="text-2xl font-bold tabular-nums" style="color: var(--app-foreground)">{{ liveGames.length }}</p>
              <p class="text-xs" style="color: var(--app-muted)">Live Now</p>
            </div>
          </div>

          <div
            class="flex items-center gap-3 rounded-xl border p-4"
            style="background: var(--app-surface); border-color: var(--app-border)"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              style="background: color-mix(in srgb, var(--app-accent) 12%, transparent)"
            >
              <Calendar class="h-5 w-5" style="color: var(--app-accent)" />
            </div>
            <div>
              <p class="text-2xl font-bold tabular-nums" style="color: var(--app-foreground)">{{ upcomingGames.length }}</p>
              <p class="text-xs" style="color: var(--app-muted)">Upcoming</p>
            </div>
          </div>

          <div
            class="flex items-center gap-3 rounded-xl border p-4"
            style="background: var(--app-surface); border-color: var(--app-border)"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              style="background: color-mix(in srgb, #f59e0b 12%, transparent)"
            >
              <Star class="h-5 w-5" style="color: #f59e0b" />
            </div>
            <div>
              <p class="text-2xl font-bold tabular-nums" style="color: var(--app-foreground)">{{ favoriteGames.length }}</p>
              <p class="text-xs" style="color: var(--app-muted)">Favorite Games</p>
            </div>
          </div>

          <div
            class="flex items-center gap-3 rounded-xl border p-4"
            style="background: var(--app-surface); border-color: var(--app-border)"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              style="background: color-mix(in srgb, var(--app-accent) 12%, transparent)"
            >
              <Trophy class="h-5 w-5" style="color: var(--app-accent)" />
            </div>
            <div>
              <p class="text-2xl font-bold tabular-nums" style="color: var(--app-foreground)">{{ favoriteCodes.length }}</p>
              <p class="text-xs" style="color: var(--app-muted)">Tracked Teams</p>
            </div>
          </div>
        </div>

        <!-- Main content: two columns -->
        <div class="grid gap-6 lg:grid-cols-3">
          <!-- Left column: Games -->
          <div class="flex flex-col gap-6 lg:col-span-2">
            <!-- Live Games -->
            <section v-if="liveGames.length > 0">
              <div class="mb-3 flex items-center gap-2">
                <LiveIndicator />
                <h2 class="text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">Live Games</h2>
              </div>
              <div class="grid gap-3 md:grid-cols-2">
                <GameCard
                  v-for="game in liveGames"
                  :key="game.id"
                  :game="game"
                  :favorite-team-codes="favoriteCodes"
                  @toggle-favorite="onToggleFavorite"
                />
              </div>
            </section>

            <!-- Favorite Games -->
            <section v-if="favoriteGames.length > 0">
              <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">
                Your Teams
              </h2>
              <div class="grid gap-3 md:grid-cols-2">
                <GameCard
                  v-for="game in favoriteGames"
                  :key="game.id"
                  :game="game"
                  :favorite-team-codes="favoriteCodes"
                  @toggle-favorite="onToggleFavorite"
                />
              </div>
            </section>

            <!-- Upcoming Games -->
            <section v-if="upcomingGames.length > 0">
              <h2 class="mb-3 text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">
                Upcoming
              </h2>
              <div class="grid gap-3 md:grid-cols-2">
                <GameCard
                  v-for="game in upcomingGames"
                  :key="game.id"
                  :game="game"
                  :favorite-team-codes="favoriteCodes"
                  compact
                  @toggle-favorite="onToggleFavorite"
                />
              </div>
            </section>

            <!-- Empty state -->
            <EmptyState
              v-if="liveGames.length === 0 && favoriteGames.length === 0 && upcomingGames.length === 0"
              title="No games today"
              message="Check back later for live scores and upcoming games"
            />
          </div>

          <!-- Right column: Top standings -->
          <div class="flex flex-col gap-4">
            <h2 class="text-sm font-semibold uppercase tracking-wider" style="color: var(--app-muted)">
              Top 5 Standings
            </h2>
            <div
              class="flex flex-col gap-2 rounded-xl border p-4"
              style="background: var(--app-surface); border-color: var(--app-border)"
            >
              <div
                v-for="(entry, idx) in topStandings"
                :key="entry.team.id"
                class="flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-[var(--app-background)]"
              >
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold"
                    :style="{
                      background: idx < 3 ? 'var(--app-accent)' : 'color-mix(in srgb, var(--app-muted) 20%, transparent)',
                      color: idx < 3 ? 'var(--app-accent-foreground)' : 'var(--app-muted)',
                    }"
                  >
                    {{ entry.rank }}
                  </span>
                  <div>
                    <p class="text-sm font-medium" style="color: var(--app-foreground)">
                      {{ entry.team.fullName }}
                    </p>
                    <p class="text-[11px]" style="color: var(--app-muted)">
                      {{ entry.conference }}
                    </p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-sm font-semibold tabular-nums" style="color: var(--app-foreground)">
                    {{ entry.wins }}-{{ entry.losses }}
                  </p>
                  <p class="text-[11px] tabular-nums" style="color: var(--app-muted)">
                    {{ entry.pct.toFixed(3) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
