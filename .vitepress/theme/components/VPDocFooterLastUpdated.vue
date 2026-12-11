<script setup lang="ts">
// Drop-in replacement for VitePress's default VPDocFooterLastUpdated (the Vite
// alias in config.mts maps the default theme's import to this file).
//
// It keeps the default date rendering, but fixes the *label*: VitePress computes
// `lastUpdated` from the last git commit of the file in this repository, which
// for aggregated (MANAGED) content is the nightly aggregation run — a
// synchronization date, not a content-edit or validation date. Aggregated pages
// therefore say "Last synchronized"; LOCAL pages keep "Last updated".
//
// It also renders the optional `validatedAgainst` frontmatter field, which
// maintainers set only after they have actually verified a procedure against a
// Gardener release. See README.md, "Dates and version transparency".
import { ref, computed, watchEffect, onMounted } from 'vue'
import { useData } from 'vitepress'

const { theme, page, lang, frontmatter } = useData()

const fm = computed(() => frontmatter.value as Record<string, any>)

const isAggregated = computed(() => {
  if (fm.value.local === true) return false
  return Boolean(fm.value.github_repo) || fm.value.auto_generated === true
})

const validatedAgainst = computed(() => {
  const value = fm.value.validatedAgainst
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
})

const timestamp = computed(() => {
  const value = page.value.lastUpdated
  const millis = typeof value === 'number'
    ? value
    : value
      ? new Date(value as unknown as string).getTime()
      : Number.NaN
  return Number.isFinite(millis) && millis > 0 ? millis : null
})

const date = computed(() => new Date(timestamp.value ?? 0))
const isoDatetime = computed(() => (timestamp.value ? date.value.toISOString() : ''))
const datetime = ref('')

// set time on mounted hook to avoid hydration mismatch due to
// potential differences in timezones of the server and clients
onMounted(() => {
  watchEffect(() => {
    if (!timestamp.value) {
      datetime.value = ''
      return
    }
    datetime.value = new Intl.DateTimeFormat(
      theme.value.lastUpdated?.formatOptions?.forceLocale ? lang.value : undefined,
      theme.value.lastUpdated?.formatOptions ?? {
        dateStyle: 'short',
        timeStyle: 'short'
      }
    ).format(date.value)
  })
})
</script>

<template>
  <div v-if="timestamp || validatedAgainst" class="VPLastUpdated">
    <p v-if="timestamp">
      {{ isAggregated ? 'Last synchronized' : (theme.lastUpdated?.text || theme.lastUpdatedText || 'Last updated') }}:
      <time :datetime="isoDatetime">{{ datetime }}</time>
    </p>
    <p v-if="validatedAgainst" class="VPLastUpdatedValidated">
      Validated against {{ validatedAgainst }}
    </p>
  </div>
</template>

<style scoped>
.VPLastUpdated {
  line-height: 24px;
  font-size: 14px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

@media (min-width: 640px) {
  .VPLastUpdated {
    line-height: 32px;
  }
}

.VPLastUpdatedValidated {
  margin-top: -18px;
  font-size: 13px;
  font-weight: 400;
  color: var(--vp-c-text-3);
}

@media (min-width: 640px) {
  .VPLastUpdatedValidated {
    margin-top: -26px;
  }
}
</style>
