<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex items-start justify-between gap-4">
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-2">
        <span
          class="inline-block h-1.5 w-1.5 rounded-full"
          style="background: var(--app-accent)"
        />
        <h1
          class="text-[11px] font-semibold tracking-[0.14em] uppercase"
          style="color: var(--app-muted)"
        >
          {{ title }}
        </h1>
      </div>
      <p
        v-if="description"
        class="mt-1.5 text-sm"
        style="color: var(--app-foreground)"
      >
        {{ description }}
      </p>
    </div>
    <slot name="actions" />
  </div>
</template>
