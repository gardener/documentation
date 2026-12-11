<script setup lang="ts">
// Renders the optional `validatedAgainst` frontmatter field, which maintainers
// set only after they have actually verified a procedure against a Gardener
// release (see README.md, "Dates and version transparency").
//
// It lives in the `doc-footer-before` slot instead of inside
// VPDocFooterLastUpdated because VitePress only mounts that component when
// `page.lastUpdated` exists. Validation metadata must also render on pages that
// opt out of dates (`lastUpdated: false`) or builds without git history.
import { computed } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()

const validatedAgainst = computed(() => {
  const value = frontmatter.value.validatedAgainst
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
})
</script>

<template>
  <p v-if="validatedAgainst" class="VPValidatedAgainst">
    Validated against {{ validatedAgainst }}
  </p>
</template>

<style scoped>
.VPValidatedAgainst {
  margin: 8px 0 0;
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}
</style>
