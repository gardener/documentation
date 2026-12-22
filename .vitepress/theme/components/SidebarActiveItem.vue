<script setup lang="ts">
// Long reference sidebars (for example the extension directory) can be taller
// than the viewport. VitePress expands the ancestors of the active item but
// does not scroll the sidebar to it, so readers landing directly on a deep page
// lose the navigation context. Bring the active item into view after mount and
// on every route change.
import { nextTick, onMounted, watch } from 'vue'
import { useData } from 'vitepress'

const { page } = useData()

async function revealActiveItem() {
  await nextTick()
  const sidebar = document.querySelector<HTMLElement>('.VPSidebar')
  if (!sidebar) return

  const active = sidebar.querySelector<HTMLElement>('.VPSidebarItem.is-active')
  if (!active) return

  const item = active.querySelector<HTMLElement>('.item') ?? active
  const sidebarRect = sidebar.getBoundingClientRect()
  const itemRect = item.getBoundingClientRect()
  const outsideViewport = itemRect.top < sidebarRect.top || itemRect.bottom > sidebarRect.bottom
  if (!outsideViewport) return

  item.scrollIntoView({ block: 'nearest' })
}

onMounted(revealActiveItem)
watch(() => page.value.relativePath, revealActiveItem)
</script>

<template>
  <span hidden />
</template>
