import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { categoryIds } from '../lib/catalog';
import { DEFAULT_QUERY, parseQuery, toSearchParams, type CatalogQuery } from '../lib/query';

/** The catalog query lives in the URL, so every filtered view can be shared and bookmarked. */
export function useCatalogQuery() {
  const [params, setParams] = useSearchParams();
  const query = useMemo(() => parseQuery(params, categoryIds), [params]);

  const update = useCallback(
    (patch: Partial<CatalogQuery>) => setParams(toSearchParams({ ...query, ...patch }), { replace: true }),
    [query, setParams],
  );

  /** Clears search text and every filter; keeps the chosen sort order. */
  const reset = useCallback(
    () => setParams(toSearchParams({ ...DEFAULT_QUERY, sort: query.sort }), { replace: true }),
    [query.sort, setParams],
  );

  return { query, update, reset };
}
