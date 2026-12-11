<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { browser } from 'wxt/browser';
import type { WidgetConfig } from '../../../types/layout';
import { notifyError } from '../../../composables/useNotify';
import { sanitizeSearchConfig } from './config';

const props = defineProps<{ config: WidgetConfig }>();
const config = computed(() => sanitizeSearchConfig(props.config));

const query = ref('');
const input = ref<HTMLInputElement | null>(null);
const label = computed(() => config.value.placeholder || 'Search the web');

onMounted(() => config.value.autofocus && input.value?.focus());

/** Searches with the browser's default engine. Called straight from the submit event: Firefox wants user input. */
function submit() {
  const text = query.value.trim();
  if (!text) return;
  // Missing on the dev HTTP page, where there's no extension API.
  if (!browser.search?.query) return notifyError('Searching needs the installed extension.');
  browser.search.query({ text, disposition: config.value.newTab ? 'NEW_TAB' : 'CURRENT_TAB' })
    .catch(() => notifyError('The browser couldn\'t run that search.'));
}
</script>

<template>
  <div class="wrap">
  <form class="search" role="search" @submit.prevent="submit">
    <input ref="input" v-model="query" type="search" :placeholder="label" :aria-label="label" autocomplete="off" enterkeyhint="search" />
  </form>
  </div>
</template>

<style scoped>
.wrap { display: flex; flex-direction: column; justify-content: center; height: 100%; }
.search { display: flex; align-items: center; }
input {
  width: 100%; font: inherit; font-size: 1.1em; padding: 0.55rem 1rem; color: var(--text); background: color-mix(in srgb, var(--bg) calc(var(--surface-opacity, 1) * 100%), transparent); backdrop-filter: blur(var(--surface-blur, 0px));
  border: 1px solid var(--border); border-radius: calc(var(--radius) * 2); outline: none;
}
input:focus-visible { border-color: var(--accent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--accent) 35%, transparent); }
</style>
