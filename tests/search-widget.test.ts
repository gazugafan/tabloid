import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browser } from 'wxt/browser';
import SearchWidget from '../components/widgets/search/SearchWidget.vue';
import { DEFAULT_SEARCH_CONFIG, sanitizeSearchConfig } from '../components/widgets/search/config';

describe('search config', () => {
  it('falls back to defaults for unknown values', () => {
    expect(sanitizeSearchConfig({ newTab: 'yes' })).toEqual(DEFAULT_SEARCH_CONFIG);
  });

  it('drops the engine settings older versions saved', () => {
    expect(sanitizeSearchConfig({ engine: 'google', customUrl: 'https://x.test/?q=%s', newTab: true })).toEqual({ ...DEFAULT_SEARCH_CONFIG, newTab: true });
  });
});

describe('SearchWidget', () => {
  let query: ReturnType<typeof vi.fn>;
  const search = browser as unknown as { search?: { query: unknown } };
  const original = search.search;

  beforeEach(() => {
    query = vi.fn().mockResolvedValue(undefined);
    search.search = { query };
  });
  afterEach(() => {
    search.search = original;
    vi.restoreAllMocks();
  });

  it('searches with the browser\'s default engine in this tab', async () => {
    const wrapper = mount(SearchWidget, { props: { config: { engine: 'google' } } });
    await wrapper.find('input').setValue('  cats & dogs ');
    await wrapper.find('form').trigger('submit');
    expect(query).toHaveBeenCalledWith({ text: 'cats & dogs', disposition: 'CURRENT_TAB' });
  });

  it('opens the results in a new tab when asked', async () => {
    const wrapper = mount(SearchWidget, { props: { config: { newTab: true } } });
    await wrapper.find('input').setValue('vue');
    await wrapper.find('form').trigger('submit');
    expect(query).toHaveBeenCalledWith({ text: 'vue', disposition: 'NEW_TAB' });
  });

  it('does nothing for an empty search', async () => {
    const wrapper = mount(SearchWidget, { props: { config: { newTab: true } } });
    await wrapper.find('input').setValue('   ');
    await wrapper.find('form').trigger('submit');
    expect(query).not.toHaveBeenCalled();
  });
});
