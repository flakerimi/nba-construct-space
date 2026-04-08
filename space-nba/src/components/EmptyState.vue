<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title: string
  message?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div
      class="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
      style="background: color-mix(in srgb, var(--app-accent) 10%, transparent)"
    >
      <slot name="icon">
        <Inbox class="h-7 w-7" style="color: var(--app-accent)" />
      </slot>
    </div>
    <h3 class="text-base font-semibold" style="color: var(--app-foreground)">{{ title }}</h3>
    <p v-if="message" class="mt-1 max-w-xs text-sm" style="color: var(--app-muted)">{{ message }}</p>
    <div class="mt-4">
      <slot />
    </div>
  </div>
</template>
