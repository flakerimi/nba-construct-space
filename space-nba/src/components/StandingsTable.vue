<script setup lang="ts">
import { Star } from 'lucide-vue-next'
import type { StandingsEntry } from '../types/nba'

defineProps<{
  entries: StandingsEntry[]
  favoriteTeamCodes?: string[]
}>()

const emit = defineEmits<{
  toggleFavorite: [teamId: string, teamCode: string]
}>()

function isFav(code: string, favs?: string[]) {
  return favs?.includes(code) ?? false
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="text-left text-xs uppercase tracking-wider" style="color: var(--app-muted)">
          <th class="w-8 py-2 pl-2">#</th>
          <th class="py-2">Team</th>
          <th class="py-2 text-center">W</th>
          <th class="py-2 text-center">L</th>
          <th class="py-2 text-center">PCT</th>
          <th class="py-2 text-center">GB</th>
          <th class="py-2 text-center">STRK</th>
          <th class="w-8 py-2" />
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="entry in entries"
          :key="entry.team.id"
          class="border-t transition-colors hover:bg-[var(--app-background)]"
          style="border-color: var(--app-border)"
        >
          <td class="py-2.5 pl-2 font-medium" style="color: var(--app-muted)">{{ entry.rank }}</td>
          <td class="py-2.5">
            <div class="flex items-center gap-2">
              <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
                {{ entry.team.code }}
              </span>
              <span class="font-medium" style="color: var(--app-foreground)">
                {{ entry.team.fullName }}
              </span>
            </div>
          </td>
          <td class="py-2.5 text-center font-semibold tabular-nums" style="color: var(--app-foreground)">
            {{ entry.wins }}
          </td>
          <td class="py-2.5 text-center tabular-nums" style="color: var(--app-muted)">
            {{ entry.losses }}
          </td>
          <td class="py-2.5 text-center tabular-nums" style="color: var(--app-foreground)">
            {{ entry.pct.toFixed(3) }}
          </td>
          <td class="py-2.5 text-center tabular-nums" style="color: var(--app-muted)">
            {{ entry.gamesBack != null ? entry.gamesBack : '—' }}
          </td>
          <td class="py-2.5 text-center text-xs" style="color: var(--app-muted)">
            {{ entry.streak ?? '—' }}
          </td>
          <td class="py-2.5 pr-2">
            <button
              class="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-[var(--app-background)]"
              @click="emit('toggleFavorite', entry.team.id, entry.team.code)"
            >
              <Star
                class="h-3.5 w-3.5"
                :fill="isFav(entry.team.code, favoriteTeamCodes) ? 'currentColor' : 'none'"
                style="color: var(--app-accent)"
              />
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
