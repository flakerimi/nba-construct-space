<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Settings, Palette } from 'lucide-vue-next'
import { Card, Button, Badge } from '@construct-space/ui'
import {
  readPreferences,
  writePreferences,
  setThemeDensity,
} from '../services/nba/preferences'
import type { UserPreferences } from '../types/nba'

const prefs = ref<UserPreferences>(readPreferences())
const saved = ref(false)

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
})
</script>

<template>
  <div class="min-h-full p-4 md:p-6" style="background: var(--app-background); color: var(--app-foreground)">
    <div class="mx-auto flex max-w-2xl flex-col gap-6">

      <!-- Page header -->
      <Card variant="muted">
        <template #header>
          <div class="flex items-start gap-3">
            <Settings class="size-5 text-[var(--app-muted)] mt-0.5 shrink-0" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal text-[var(--app-foreground)] leading-tight after:content-['.'] after:text-[var(--app-accent)]">Settings</h3>
              <p class="text-sm text-[var(--app-muted)] mt-0.5">Configure your NBA space.</p>
            </div>
          </div>
        </template>
        <template #accessory>
          <transition name="fade">
            <Badge v-if="saved" color="success" size="xs" label="Saved" />
          </transition>
        </template>
      </Card>

      <!-- Display -->
      <Card>
        <template #header>
          <div class="flex items-start gap-3">
            <Palette class="size-4 text-[var(--app-accent)] mt-0.5 shrink-0" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal text-[var(--app-foreground)] leading-tight after:content-['.'] after:text-[var(--app-accent)]">Display</h3>
              <p class="text-xs text-[var(--app-muted)] mt-0.5">Choose your preferred density.</p>
            </div>
          </div>
        </template>
        <div class="flex gap-2">
          <Button
            v-for="opt in [
              { key: 'comfortable' as const, label: 'Comfortable' },
              { key: 'compact' as const, label: 'Compact' },
            ]"
            :key="opt.key"
            size="sm"
            :label="opt.label"
            :variant="prefs.themeDensity === opt.key ? 'solid' : 'outline'"
            class="flex-1"
            @click="setDensity(opt.key)"
          />
        </div>
      </Card>

      <!-- Favorites -->
      <Card>
        <template #header>
          <div class="flex items-start gap-3">
            <Settings class="size-4 text-[var(--app-accent)] mt-0.5 shrink-0" />
            <div class="min-w-0 flex-1">
              <h3 class="text-sm tracking-[0.08em] uppercase font-normal text-[var(--app-foreground)] leading-tight after:content-['.'] after:text-[var(--app-accent)]">Favorites</h3>
              <p class="text-xs text-[var(--app-muted)] mt-0.5">
                {{ prefs.favoriteTeamCodes.length }} favorite team{{ prefs.favoriteTeamCodes.length !== 1 ? 's' : '' }}
                <span v-if="prefs.favoriteTeamCodes.length > 0"> — {{ prefs.favoriteTeamCodes.join(', ') }}</span>
                <span v-else> — None selected</span>
              </p>
            </div>
          </div>
        </template>
        <template v-if="prefs.favoriteTeamCodes.length > 0" #accessory>
          <Button
            variant="ghost"
            color="error"
            size="xs"
            icon="lucide:trash-2"
            title="Clear all favorites"
            @click="clearFavorites"
          />
        </template>
        <template v-if="prefs.favoriteTeamCodes.length === 0">
          <p class="text-xs" style="color: var(--app-muted)">No favorites set. Browse teams or players to add some.</p>
        </template>
      </Card>

      <!-- About -->
      <Card variant="muted">
        <template #header>
          <h3 class="text-sm tracking-[0.08em] uppercase font-normal text-[var(--app-foreground)] leading-tight after:content-['.'] after:text-[var(--app-accent)]">About</h3>
        </template>
        <div class="space-y-1 text-xs" style="color: var(--app-muted)">
          <p>NBA Space v0.1.0</p>
          <p>Live scores, standings, and team tracking for Construct.</p>
          <p>Data from the official NBA CDN.</p>
        </div>
      </Card>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
