<script setup lang="ts">
import VPLink from 'vitepress/dist/client/theme-default/components/VPLink.vue'

const props = defineProps<{
  cards: {
    title: string
    details: string
    link: string
  }[]
  columns?: number
}>()
</script>

<template>
  <div
    class="card-grid"
    :style="props.columns !== undefined ? { gridTemplateColumns: `repeat(${props.columns}, 1fr)` } : {}"
  >
    <VPLink v-for="card in props.cards" :key="card.title" :href="card.link" class="card">
      <h3 class="card-title">{{ card.title }}</h3>
      <p class="card-details">{{ card.details }}</p>
    </VPLink>
  </div>
</template>

<style scoped>
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 1fr;
  gap: 16px;
  margin: 16px 0;
}

@media (max-width: 640px) {
  .card-grid {
    grid-template-columns: 1fr !important;
  }
}

.card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  padding: 20px 24px;
  background-color: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.25s, background-color 0.25s;
}

.card:hover {
  border-color: var(--vp-c-brand-1);
  background-color: var(--vp-c-bg-soft-up);
  text-decoration: none;
}

.card-title {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  line-height: 24px;
  border: none;
}

.card-details {
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
  line-height: 22px;
}
</style>
