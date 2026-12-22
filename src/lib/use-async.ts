import { useCallback, useEffect, useRef, useState } from 'react';

/** Small data hook: loads when deps change, exposes reload() for pull-to-refresh. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });

  const run = useCallback((isAlive: () => boolean) => fnRef.current().then(
    d => { if (isAlive()) { setData(d); setError(undefined); setLoading(false); } },
    e => { if (isAlive()) { setError(e instanceof Error ? e.message : 'Something went wrong'); setLoading(false); } },
  ), []);

  useEffect(() => {
    let alive = true;
    void run(() => alive);
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  const reload = useCallback(async () => {
    setLoading(true);
    await run(() => true);
  }, [run]);

  return { data, error, loading, reload };
}
