<script setup lang="ts">
defineProps<{ size?: 'sm' | 'md' }>()
</script>

<template>
  <span class="inline-flex items-center gap-1.5">
    <span
      class="relative flex"
      :class="size === 'sm' ? 'h-2 w-2' : 'h-2.5 w-2.5'"
    >
      <span class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75" style="background: #ef4444" />
      <span class="relative inline-flex h-full w-full rounded-full" style="background: #ef4444" />
    </span>
    <span class="text-xs font-semibold uppercase" style="color: #ef4444">LIVE</span>
  </span>
</template>
