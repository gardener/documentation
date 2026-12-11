<script setup lang="ts">
import { useData } from 'vitepress'
import { computed } from 'vue'
// VPLink normalizes hrefs via cleanUrls (strips .md), matching how sidebar links are handled
import VPLink from 'vitepress/dist/client/theme-default/components/VPLink.vue'

const { frontmatter, page } = useData()

const children = computed(() => frontmatter.value.taxonomyChildren as Array<{ text: string; link: string }> | undefined)

const pageTitle = computed(() => {
  return frontmatter.value.title || page.value.title || ''
})

const description = computed(() => {
  const value = frontmatter.value.description
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : ''
})
</script>

<template>
  <div v-if="children?.length" class="taxonomy-index">
    <h1>{{ pageTitle }}</h1>
    <p v-if="description" class="taxonomy-intro">{{ description }}</p>
    <ul class="taxonomy-list">
      <li v-for="child in children" :key="child.link">
        <VPLink :href="child.link">{{ child.text }}</VPLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.taxonomy-index {
  margin-bottom: 1rem;
}

.taxonomy-index h1 {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.25;
  margin-bottom: 1rem;
}

.taxonomy-intro {
  margin: -0.4rem 0 1rem;
  color: var(--vp-c-text-2);
}

.taxonomy-list {
  list-style: disc;
  padding-left: 1.5rem;
}

.taxonomy-list li {
  margin: 0.4rem 0;
}

.taxonomy-list a {
  color: var(--vp-c-brand-1);
  text-decoration: none;
  font-size: 1rem;
  transition: color 0.2s;
}

.taxonomy-list a:hover {
  color: var(--vp-c-brand-2);
  text-decoration: underline;
}
</style>
