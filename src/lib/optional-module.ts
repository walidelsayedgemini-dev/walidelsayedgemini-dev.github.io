/** Optional decoration must never reject through React.lazy and take down the page. */
export async function withModuleFallback<T>(
  load: () => Promise<{ default: T }>,
  fallback: T,
): Promise<{ default: T }> {
  try {
    return await load();
  } catch {
    return { default: fallback };
  }
}
