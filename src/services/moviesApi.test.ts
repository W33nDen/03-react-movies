import { afterEach, describe, expect, test, vi } from 'vitest';
import axios from 'axios';
import handler from '../../api/movies';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));

function response() {
  const result = {
    status: vi.fn(() => result),
    json: vi.fn(() => {}),
  };
  return result;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe('server movie API', () => {
  test('forwards valid searches using a server-only token', async () => {
    vi.stubEnv('VITE_TMDB_TOKEN', 'example-server-token');
    vi.mocked(axios.get).mockResolvedValue({ data: { results: [] } });
    const res = response();
    await handler({ method: 'GET', query: { query: ' dune ' } }, res);
    expect(axios.get).toHaveBeenCalledWith(
      'https://api.themoviedb.org/3/search/movie',
      {
        headers: { Authorization: 'Bearer example-server-token' },
        params: { query: 'dune' },
      },
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ results: [] });
  });

  test('rejects an invalid query without contacting TMDB', async () => {
    const res = response();
    await handler({ method: 'GET', query: { query: ' ' } }, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(axios.get).not.toHaveBeenCalled();
  });

  test('reports an upstream failure without exposing credentials', async () => {
    vi.stubEnv('VITE_TMDB_TOKEN', 'example-server-token');
    vi.mocked(axios.get).mockRejectedValue(new Error('failure'));
    const res = response();
    await handler({ method: 'GET', query: { query: 'dune' } }, res);
    expect(res.status).toHaveBeenCalledWith(502);
    expect(res.json).toHaveBeenCalledWith({ error: 'Unable to fetch movies' });
  });
});
