import { useCallback, useEffect, useState } from 'react';
import { api } from '../../lib/api';

// Fetches `path` and refetches when it changes or `reload()` is called.
export function useLoad(path, onUnauthorized) {
  const [state, setState] = useState({ path: null, data: null, error: '' });
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then((data) => setState({ path, data, error: '' }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err.status === 401) onUnauthorized();
        else setState({ path, data: null, error: err.message });
      });
    return () => controller.abort();
  }, [path, count, onUnauthorized]);

  const reload = useCallback(() => setCount((n) => n + 1), []);
  const fresh = state.path === path;
  return { data: fresh ? state.data : null, error: fresh ? state.error : '', loading: !fresh, reload };
}
