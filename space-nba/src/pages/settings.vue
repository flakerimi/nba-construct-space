<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Settings, Key, Palette, Trash2 } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'
import {
  readPreferences,
  writePreferences,
  readBallDontLieApiKey,
  writeBallDontLieApiKey,
  setThemeDensity,
} from '../services/nba/preferences'
import type { UserPreferences } from '../types/nba'

const prefs = ref<UserPreferences>(readPreferences())
const apiKey = ref(readBallDontLieApiKey())
const saved = ref(false)

function saveApiKey() {
  writeBallDontLieApiKey(apiKey.value)
  flashSaved()
}

function setDensity(d: UserPreferences['themeDensity']) {
  prefs.value = setThemeDensity(d)
  flashSaved()
}

function clearFavorites() {
  prefs.value = {
    ...prefs.value,
    favoriteTeamIds: [],
    favoriteTeamCodes: [],
    favoritePlayerIds: [],
  }
  writePreferences(prefs.value)
  flashSaved()
}

function flashSaved() {
  saved.value = true
  setTimeout(() => { saved.value = false }, 2000)
}

onMounted(() => {
  prefs.value = readPreferences()
  apiKey.value = readBallDontLieApiKey()
})
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-2xl flex-col gap-6">
      <PageHeader title="Settings" description="Configure your NBA space">
        <template #actions>
          <transition name="fade">
            <span
              v-if="saved"
              class="rounded-lg px-3 py-1.5 text-xs font-medium"
              style="background: color-mix(in srgb, var(--app-accent) 12%, transparent); color: var(--app-accent)"
            >
              ✓ Saved
            </span>
          </transition>
        </template>
      </PageHeader>

      <!-- API Key -->
      <section
        class="rounded-xl border p-5"
        style="background: var(--app-surface); border-color: var(--app-border)"
      >
        <div class="mb-4 flex items-center gap-2">
          <Key class="h-4 w-4" style="color: var(--app-accent)" />
          <h2 class="text-sm font-semibold" style="color: var(--app-foreground)">API Key</h2>
        </div>
        <p class="mb-3 text-xs" style="color: var(--app-muted)">
          Enter your BallDontLie API key for live data. Get one at
          <a
            href="https://www.balldontlie.io"
            target="_blank"
            class="underline"
            style="color: var(--app-accent)"
          >
            balldontlie.io
          </a>
        </p>
        <div class="flex gap-2">
          <input
            v-model="apiKey"
            type="password"
            placeholder="Enter API key..."
            class="flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-1"
            style="
              background: var(--app-background);
              border-color: var(--app-border);
              color: var(--app-foreground);
            "
          />
          <button
            class="rounded-lg px-4 py-2 text-sm font-medium transition-colors"
            style="background: var(--app-accent); color: var(--app-accent-foreground)"
            @click="saveApiKey"
          >
            Save
          </button>
        </div>
      </section>

      <!-- Display -->
      <section
        class="rounded-xl border p-5"
        style="background: var(--app-surface); border-color: var(--app-border)"
      >
        <div class="mb-4 flex items-center gap-2">
          <Palette class="h-4 w-4" style="color: var(--app-accent)" />
          <h2 class="text-sm font-semibold" style="color: var(--app-foreground)">Display</h2>
        </div>
        <p class="mb-3 text-xs" style="color: var(--app-muted)">Choose your preferred density</p>
        <div class="flex gap-2">
          <button
            v-for="opt in [
              { key: 'comfortable' as const, label: 'Comfortable' },
              { key: 'compact' as const, label: 'Compact' },
            ]"
            :key="opt.key"
            class="flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
            :style="{
              background: prefs.themeDensity === opt.key ? 'var(--app-accent)' : 'transparent',
              borderColor: prefs.themeDensity === opt.key ? 'var(--app-accent)' : 'var(--app-border)',
              color: prefs.themeDensity === opt.key ? 'var(--app-accent-foreground)' : 'var(--app-muted)',
            }"
            @click="setDensity(opt.key)"
          >
            {{ opt.label }}
          </button>
        </div>
      </section>

      <!-- Favorites management -->
      <section
        class="rounded-xl border p-5"
        style="background: var(--app-surface); border-color: var(--app-border)"
      >
        <div class="mb-4 flex items-center gap-2">
          <Settings class="h-4 w-4" style="color: var(--app-accent)" />
          <h2 class="text-sm font-semibold" style="color: var(--app-foreground)">Favorites</h2>
        </div>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm" style="color: var(--app-foreground)">
              {{ prefs.favoriteTeamCodes.length }} favorite team{{ prefs.favoriteTeamCodes.length !== 1 ? 's' : '' }}
            </p>
            <p class="text-xs" style="color: var(--app-muted)">
              {{ prefs.favoriteTeamCodes.length > 0 ? prefs.favoriteTeamCodes.join(', ') : 'None selected' }}
            </p>
          </div>
          <button
            v-if="prefs.favoriteTeamCodes.length > 0"
            class="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--app-background)]"
            style="border-color: var(--app-border); color: #ef4444"
            @click="clearFavorites"
          >
            <Trash2 class="h-3.5 w-3.5" />
            Clear all
          </button>
        </div>
      </section>

      <!-- About -->
      <section
        class="rounded-xl border p-5"
        style="background: var(--app-surface); border-color: var(--app-border)"
      >
        <h2 class="mb-2 text-sm font-semibold" style="color: var(--app-foreground)">About</h2>
        <div class="space-y-1 text-xs" style="color: var(--app-muted)">
          <p>NBA Space v0.1.0</p>
          <p>Live scores, standings, and team tracking for Construct.</p>
          <p>Data provided by mock provider or BallDontLie API.</p>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
