<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex items-center justify-between">
    <div>
      <h1 class="text-xl font-bold" style="color: var(--app-foreground)">{{ title }}</h1>
      <p v-if="description" class="mt-1 text-sm" style="color: var(--app-muted)">{{ description }}</p>
    </div>
    <slot name="actions" />
  </div>
</template>
