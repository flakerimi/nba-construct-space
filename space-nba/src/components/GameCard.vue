<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import { Card, Badge } from '@construct-space/ui'
import LiveIndicator from './LiveIndicator.vue'
import type { GameSummary } from '../types/nba'

const props = defineProps<{
  game: GameSummary
  favoriteTeamCodes?: string[]
  compact?: boolean
}>()

const emit = defineEmits<{
  toggleFavorite: [teamId: string, teamCode: string]
}>()

function formatTime(game: GameSummary) {
  if (game.isFinal) return 'Final'
  if (game.isLive) return `${game.clock || 'Live'}${game.period ? ` • Q${game.period}` : ''}`
  return new Date(game.startTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function isFav(code: string) {
  return props.favoriteTeamCodes?.includes(code) ?? false
}

function winnerSide(game: GameSummary): 'home' | 'away' | null {
  if (!game.isFinal) return null
  return game.home.score > game.away.score ? 'home' : 'away'
}
</script>

<template>
  <Card hover class="group">
    <div class="p-4">
      <!-- Status row -->
      <div class="mb-3 flex items-center justify-between">
        <LiveIndicator v-if="game.isLive" size="sm" />
        <span
          v-else-if="game.isFinal"
          class="text-xs font-medium uppercase tracking-wide"
          style="color: var(--app-muted)"
        >
          Final
        </span>
        <span v-else class="text-xs" style="color: var(--app-muted)">
          {{ formatTime(game) }}
        </span>

        <div v-if="game.nationalBroadcasts.length" class="flex gap-1">
          <Badge
            v-for="channel in game.nationalBroadcasts"
            :key="channel"
            :label="channel"
            variant="accent"
            size="xs"
          />
        </div>
      </div>

      <!-- Away team -->
      <div class="flex items-center justify-between py-1.5">
        <div class="flex items-center gap-2.5">
          <button
            class="flex h-5 w-5 items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100"
            @click.stop="emit('toggleFavorite', game.away.team.id, game.away.team.code)"
          >
            <Star
              class="h-3.5 w-3.5"
              :fill="isFav(game.away.team.code) ? 'currentColor' : 'none'"
              style="color: var(--app-accent)"
            />
          </button>
          <span
            class="text-xs font-bold tracking-wider"
            style="color: var(--app-muted)"
          >
            {{ game.away.team.code }}
          </span>
          <span
            class="text-sm font-medium"
            :style="{ color: winnerSide(game) === 'away' ? 'var(--app-foreground)' : 'var(--app-muted)' }"
          >
            {{ game.away.team.fullName }}
          </span>
        </div>
        <span
          class="min-w-[2.5rem] text-right text-lg font-bold tabular-nums"
          :style="{
            color: winnerSide(game) === 'away' ? 'var(--app-foreground)' : 'var(--app-muted)',
          }"
        >
          {{ game.away.score }}
        </span>
      </div>

      <!-- Home team -->
      <div class="flex items-center justify-between py-1.5">
        <div class="flex items-center gap-2.5">
          <button
            class="flex h-5 w-5 items-center justify-center rounded opacity-0 transition-opacity group-hover:opacity-100"
            @click.stop="emit('toggleFavorite', game.home.team.id, game.home.team.code)"
          >
            <Star
              class="h-3.5 w-3.5"
              :fill="isFav(game.home.team.code) ? 'currentColor' : 'none'"
              style="color: var(--app-accent)"
            />
          </button>
          <span
            class="text-xs font-bold tracking-wider"
            style="color: var(--app-muted)"
          >
            {{ game.home.team.code }}
          </span>
          <span
            class="text-sm font-medium"
            :style="{ color: winnerSide(game) === 'home' ? 'var(--app-foreground)' : 'var(--app-muted)' }"
          >
            {{ game.home.team.fullName }}
          </span>
        </div>
        <span
          class="min-w-[2.5rem] text-right text-lg font-bold tabular-nums"
          :style="{
            color: winnerSide(game) === 'home' ? 'var(--app-foreground)' : 'var(--app-muted)',
          }"
        >
          {{ game.home.score }}
        </span>
      </div>

      <!-- Leaders / Arena -->
      <div v-if="!compact" class="mt-2 border-t pt-2" style="border-color: var(--app-border)">
        <div v-if="game.isLive || game.isFinal" class="flex flex-wrap gap-x-4 gap-y-1">
          <span
            v-for="leader in [...(game.away.leaders ?? []), ...(game.home.leaders ?? [])]"
            :key="leader"
            class="text-[11px]"
            style="color: var(--app-muted)"
          >
            {{ leader }}
          </span>
        </div>
        <div v-else class="text-[11px]" style="color: var(--app-muted)">
          {{ game.arena }}{{ game.city ? `, ${game.city}` : '' }}
        </div>
      </div>
    </div>
  </Card>
</template>
