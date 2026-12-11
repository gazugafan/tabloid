/**
 * The Search widget always searches with the browser's own default engine (the search API), never a fixed site:
 * the Chrome Web Store's single-purpose policy requires a new tab page's search box to respect the user's choice.
 * Configs saved before then may still carry `engine` and `customUrl`; they're ignored.
 */
export interface SearchConfig {
  placeholder: string;
  newTab: boolean;
  /** Put the cursor in the box whenever the page opens. */
  autofocus: boolean;
}

export const DEFAULT_SEARCH_CONFIG: SearchConfig = { placeholder: '', newTab: false, autofocus: false };

export function sanitizeSearchConfig(raw: unknown): SearchConfig {
  const d = DEFAULT_SEARCH_CONFIG;
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    placeholder: typeof r.placeholder === 'string' ? r.placeholder.trim().slice(0, 60) : d.placeholder,
    newTab: typeof r.newTab === 'boolean' ? r.newTab : d.newTab,
    autofocus: typeof r.autofocus === 'boolean' ? r.autofocus : d.autofocus,
  };
}
