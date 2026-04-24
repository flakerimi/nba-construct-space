<script setup lang="ts">
import { computed } from 'vue'
import { Trophy } from 'lucide-vue-next'
import { Card } from '@construct-space/ui'

// Team brand colors (primary). Keyed by tri-code.
const TEAM_COLORS: Record<string, string> = {
  OKC: '#EF3B24', PHX: '#E56020', LAL: '#552583', HOU: '#CE1141',
  DEN: '#0E2240', MIN: '#0C2340', SAS: '#C4CED4', POR: '#E03A3E',
  DET: '#C8102E', ORL: '#0077C0', CLE: '#860038', TOR: '#CE1141',
  NYK: '#F58426', ATL: '#E03A3E', BOS: '#007A33', PHI: '#006BB6',
}

type Slot = { code: string; score: number } | { code: 'TBD'; score: number }

interface Series {
  top: Slot
  bottom: Slot
}

// Round 1 — West (left column top→bottom) and East (right column top→bottom)
const westR1: Series[] = [
  { top: { code: 'OKC', score: 2 }, bottom: { code: 'PHX', score: 0 } },
  { top: { code: 'LAL', score: 2 }, bottom: { code: 'HOU', score: 0 } },
  { top: { code: 'DEN', score: 1 }, bottom: { code: 'MIN', score: 1 } },
  { top: { code: 'SAS', score: 1 }, bottom: { code: 'POR', score: 1 } },
]

const eastR1: Series[] = [
  { top: { code: 'DET', score: 1 }, bottom: { code: 'ORL', score: 1 } },
  { top: { code: 'CLE', score: 2 }, bottom: { code: 'TOR', score: 1 } },
  { top: { code: 'NYK', score: 1 }, bottom: { code: 'ATL', score: 2 } },
  { top: { code: 'BOS', score: 1 }, bottom: { code: 'PHI', score: 1 } },
]

const TBD: Series = {
  top: { code: 'TBD', score: 0 },
  bottom: { code: 'TBD', score: 0 },
}

// Derived rounds — all TBD until R1 resolves.
const westR2: Series[] = [TBD, TBD]
const eastR2: Series[] = [TBD, TBD]
const westFinal: Series = TBD
const eastFinal: Series = TBD
const nbaFinal: Series = TBD

const seasonProgress = computed(() => 100)

function colorFor(code: string) {
  if (code === 'TBD') return 'var(--app-muted)'
  return TEAM_COLORS[code] ?? 'var(--app-muted)'
}

function textOn(code: string) {
  if (code === 'TBD') return 'var(--app-foreground)'
  // Light teams use dark text
  if (code === 'SAS') return '#0A0A0A'
  return '#FFFFFF'
}
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-7xl flex-col gap-6">

      <!-- Intro card -->
      <Card variant="muted">
        <template #header>
          <div class="flex items-start gap-3">
            <Trophy class="size-5 mt-0.5 shrink-0" style="color: var(--app-muted)" />
            <div class="min-w-0 flex-1">
              <h3
                class="text-sm tracking-[0.08em] uppercase font-normal leading-tight after:content-['.'] after:text-[var(--app-accent)]"
                style="color: var(--app-foreground)"
              >
                Playoffs
              </h3>
              <p class="text-sm mt-0.5" style="color: var(--app-muted)">Season progress and bracket.</p>
            </div>
          </div>
        </template>
      </Card>

      <!-- Season progress -->
      <section>
        <div class="mb-2 flex items-center justify-between">
          <p class="text-[11px] tracking-[0.14em] uppercase font-semibold" style="color: var(--app-muted)">
            Season Progress
          </p>
          <p class="text-[11px] tabular-nums font-semibold" style="color: var(--app-muted)">
            {{ seasonProgress }}%
          </p>
        </div>
        <div
          class="h-2 w-full overflow-hidden rounded-full"
          style="background: color-mix(in srgb, var(--app-muted) 20%, transparent)"
        >
          <div
            class="h-full rounded-full transition-all"
            :style="{ width: `${seasonProgress}%`, background: 'var(--app-muted)' }"
          />
        </div>
      </section>

      <!-- Playoffs title -->
      <h2 class="text-2xl font-black tracking-tight uppercase" style="color: var(--app-foreground)">
        Playoffs
      </h2>

      <!-- Bracket -->
      <div class="bracket">
        <!-- West Round 1 -->
        <div class="col col-west-r1">
          <div v-for="(s, i) in westR1" :key="`wr1-${i}`" class="series">
            <div class="slot" :style="{ background: colorFor(s.top.code), color: textOn(s.top.code) }">
              <span class="score">{{ s.top.score }}</span>
              <span class="code">{{ s.top.code }}</span>
            </div>
            <div class="slot" :style="{ background: colorFor(s.bottom.code), color: textOn(s.bottom.code) }">
              <span class="score">{{ s.bottom.score }}</span>
              <span class="code">{{ s.bottom.code }}</span>
            </div>
          </div>
        </div>

        <!-- West Round 2 -->
        <div class="col col-west-r2">
          <div v-for="(s, i) in westR2" :key="`wr2-${i}`" class="series tbd">
            <div class="slot tbd-slot">
              <span class="score">{{ s.top.score }}</span>
              <span class="code">{{ s.top.code }}</span>
            </div>
            <div class="slot tbd-slot">
              <span class="score">{{ s.bottom.score }}</span>
              <span class="code">{{ s.bottom.code }}</span>
            </div>
          </div>
        </div>

        <!-- West Conf Final -->
        <div class="col col-west-final">
          <div class="series tbd">
            <div class="slot tbd-slot">
              <span class="score">{{ westFinal.top.score }}</span>
              <span class="code">{{ westFinal.top.code }}</span>
            </div>
            <div class="slot tbd-slot">
              <span class="score">{{ westFinal.bottom.score }}</span>
              <span class="code">{{ westFinal.bottom.code }}</span>
            </div>
          </div>
        </div>

        <!-- NBA Finals (center) -->
        <div class="col col-finals">
          <div class="series tbd">
            <div class="slot tbd-slot">
              <span class="score">{{ nbaFinal.top.score }}</span>
              <span class="code">{{ nbaFinal.top.code }}</span>
            </div>
            <div class="slot tbd-slot">
              <span class="score">{{ nbaFinal.bottom.score }}</span>
              <span class="code">{{ nbaFinal.bottom.code }}</span>
            </div>
          </div>
        </div>

        <!-- East Conf Final -->
        <div class="col col-east-final">
          <div class="series tbd">
            <div class="slot tbd-slot">
              <span class="code">{{ eastFinal.top.code }}</span>
              <span class="score">{{ eastFinal.top.score }}</span>
            </div>
            <div class="slot tbd-slot">
              <span class="code">{{ eastFinal.bottom.code }}</span>
              <span class="score">{{ eastFinal.bottom.score }}</span>
            </div>
          </div>
        </div>

        <!-- East Round 2 -->
        <div class="col col-east-r2">
          <div v-for="(s, i) in eastR2" :key="`er2-${i}`" class="series tbd">
            <div class="slot tbd-slot">
              <span class="code">{{ s.top.code }}</span>
              <span class="score">{{ s.top.score }}</span>
            </div>
            <div class="slot tbd-slot">
              <span class="code">{{ s.bottom.code }}</span>
              <span class="score">{{ s.bottom.score }}</span>
            </div>
          </div>
        </div>

        <!-- East Round 1 -->
        <div class="col col-east-r1">
          <div v-for="(s, i) in eastR1" :key="`er1-${i}`" class="series">
            <div class="slot" :style="{ background: colorFor(s.top.code), color: textOn(s.top.code) }">
              <span class="code">{{ s.top.code }}</span>
              <span class="score">{{ s.top.score }}</span>
            </div>
            <div class="slot" :style="{ background: colorFor(s.bottom.code), color: textOn(s.bottom.code) }">
              <span class="code">{{ s.bottom.code }}</span>
              <span class="score">{{ s.bottom.score }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bracket {
  display: grid;
  grid-template-columns:
    minmax(88px, 1fr)  /* west r1 */
    minmax(76px, 0.9fr) /* west r2 */
    minmax(76px, 0.9fr) /* west final */
    minmax(76px, 0.9fr) /* finals */
    minmax(76px, 0.9fr) /* east final */
    minmax(76px, 0.9fr) /* east r2 */
    minmax(88px, 1fr);  /* east r1 */
  gap: 0;
  align-items: center;
  padding: 16px 0;
}

.col {
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  height: 100%;
  gap: 12px;
}

.col-west-r1,
.col-east-r1 {
  gap: 24px;
}

.col-west-r2,
.col-east-r2 {
  gap: 80px;
}

.col-finals {
  /* slightly larger center */
}

.series {
  display: flex;
  flex-direction: column;
  gap: 1px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
  position: relative;
}

.series.tbd {
  box-shadow: none;
}

.slot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 700;
  min-height: 32px;
}

.slot .score {
  min-width: 16px;
  text-align: center;
  font-variant-numeric: tabular-nums;
  opacity: 0.9;
}

.slot .code {
  flex: 1;
  letter-spacing: 0.04em;
}

.tbd-slot {
  background: color-mix(in srgb, var(--app-muted) 25%, transparent);
  color: var(--app-muted);
}

.tbd-slot .score {
  opacity: 0.6;
}

/* Right half: mirror layout by reversing slot contents visual order */
.col-east-r1 .slot,
.col-east-r2 .slot,
.col-east-final .slot {
  flex-direction: row;
  justify-content: flex-end;
}

.col-east-r1 .slot .code,
.col-east-r2 .slot .code,
.col-east-final .slot .code {
  text-align: right;
}

/* Connector lines between columns — simple pseudo-elements */
.col-west-r1 .series::after,
.col-east-r1 .series::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 16px;
  height: 1px;
  background: color-mix(in srgb, var(--app-muted) 40%, transparent);
}
.col-west-r1 .series::after {
  right: -16px;
}
.col-east-r1 .series::after {
  left: -16px;
}

@media (max-width: 900px) {
  .bracket {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  .col {
    flex-direction: row;
    overflow-x: auto;
    gap: 8px !important;
  }
  .series {
    min-width: 96px;
    flex-shrink: 0;
  }
  .col-west-r1 .series::after,
  .col-east-r1 .series::after {
    display: none;
  }
}
</style>
