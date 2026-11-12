export async function safeFetchJson<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
      const text = await res.text();
      console.warn(`[API] ${url} returned non-JSON content-type: "${contentType}" (status ${res.status}):`, text.substring(0, 100));
      return {
        ok: false,
        status: res.status,
        data: null,
        error: `Server returned HTTP ${res.status} non-JSON response.`
      };
    }

    const data = await res.json();
    return {
      ok: res.ok,
      status: res.status,
      data
    };
  } catch (err: any) {
    console.error(`[API] safeFetchJson failed for ${url}:`, err);
    return {
      ok: false,
      status: 0,
      data: null,
      error: err.message || 'Network communication error'
    };
  }
}
