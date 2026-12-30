// Small fetch wrapper. Rejects with an Error that carries `status` and, for
// form problems, `errors` ({ field: message }).
export async function api(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method, signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body && JSON.stringify(body),
    });
  } catch (cause) {
    throw Object.assign(new Error('We could not reach the server. Please check your connection and try again.', { cause }), { status: 0 });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) {
    throw Object.assign(new Error(data?.error || 'Something went wrong. Please try again.'), {
      status: res.status, errors: data?.errors,
    });
  }
  return data;
}
