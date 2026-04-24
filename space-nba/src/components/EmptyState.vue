<script setup lang="ts">
import { Empty } from '@construct-space/ui'

defineProps<{
  title: string
  message?: string
  icon?: string
}>()
</script>

<template>
  <Empty :icon="icon ?? 'lucide:inbox'" :title="title" :description="message">
    <slot />
  </Empty>
</template>
