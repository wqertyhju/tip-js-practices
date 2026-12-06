export class ApiError extends Error {
  constructor(message, { kind = 'http', status = 0, code = null, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function request(path, options = {}) {
  const url = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:5505/api'}${path}`;
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      let errorData = {};
      try { errorData = await res.json(); } catch (e) {}
      const err = new ApiError(errorData.error?.message || 'Ошибка запроса', {
        status: res.status,
        code: errorData.error?.code,
        details: errorData.error?.details
      });
      throw err;
    }
    if (res.status === 204) return null;
    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    if (err instanceof ApiError) throw err;
    throw new ApiError('Сетевая ошибка', { kind: 'network' });
  }
}