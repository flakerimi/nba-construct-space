<script setup lang="ts">
import { computed } from 'vue'
import { Star } from 'lucide-vue-next'
import { Table, type TableColumn } from '@construct-space/ui'
import type { StandingsEntry } from '../types/nba'

const props = defineProps<{
  entries: StandingsEntry[]
  favoriteTeamCodes?: string[]
}>()

const emit = defineEmits<{
  toggleFavorite: [teamId: string, teamCode: string]
}>()

const columns: TableColumn[] = [
  { key: 'rank', label: '#', width: '3rem', align: 'left' },
  { key: 'team', label: 'Team', align: 'left' },
  { key: 'wins', label: 'W', align: 'center', sortable: true },
  { key: 'losses', label: 'L', align: 'center', sortable: true },
  { key: 'pct', label: 'PCT', align: 'center', sortable: true },
  { key: 'gamesBack', label: 'GB', align: 'center' },
  { key: 'streak', label: 'STRK', align: 'center' },
  { key: 'fav', label: '', width: '2.5rem', align: 'center' },
]

const rows = computed(() =>
  props.entries.map((entry) => ({
    id: entry.team.id,
    rank: entry.rank,
    team: entry.team,
    wins: entry.wins,
    losses: entry.losses,
    pct: entry.pct.toFixed(3),
    gamesBack: entry.gamesBack != null ? entry.gamesBack : '—',
    streak: entry.streak ?? '—',
    fav: entry.team,
    _raw: entry,
  })),
)

function isFav(code: string) {
  return props.favoriteTeamCodes?.includes(code) ?? false
}
</script>

<template>
  <Table :columns="columns" :rows="rows" row-key="id" size="compact" striped>
    <template #cell-team="{ value }">
      <div class="flex items-center gap-2">
        <span class="text-xs font-bold tracking-wider" style="color: var(--app-accent)">
          {{ value.code }}
        </span>
        <span class="font-medium" style="color: var(--app-foreground)">
          {{ value.fullName }}
        </span>
      </div>
    </template>
    <template #cell-wins="{ value }">
      <span class="font-semibold tabular-nums" style="color: var(--app-foreground)">{{ value }}</span>
    </template>
    <template #cell-losses="{ value }">
      <span class="tabular-nums" style="color: var(--app-muted)">{{ value }}</span>
    </template>
    <template #cell-pct="{ value }">
      <span class="tabular-nums" style="color: var(--app-foreground)">{{ value }}</span>
    </template>
    <template #cell-gamesBack="{ value }">
      <span class="tabular-nums" style="color: var(--app-muted)">{{ value }}</span>
    </template>
    <template #cell-streak="{ value }">
      <span class="text-xs" style="color: var(--app-muted)">{{ value }}</span>
    </template>
    <template #cell-fav="{ value }">
      <button
        class="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-[var(--app-background)]"
        @click.stop="emit('toggleFavorite', value.id, value.code)"
      >
        <Star
          class="h-3.5 w-3.5"
          :fill="isFav(value.code) ? 'currentColor' : 'none'"
          style="color: var(--app-accent)"
        />
      </button>
    </template>
  </Table>
</template>
