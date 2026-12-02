import axios from 'axios';
import type { Movie } from '../src/types/movie.ts';

interface MovieSearchResponse {
  results: Movie[];
}

interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export default async function handler(
  req: ApiRequest,
  res: ApiResponse,
): Promise<void> {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const rawQuery = req.query?.query;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery)?.trim();
  if (!query || query.length > 100) {
    res.status(400).json({ error: 'A valid query is required' });
    return;
  }

  const token = (globalThis as { process?: { env?: Record<string, string> } })
    .process?.env?.VITE_TMDB_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'TMDB server configuration is missing' });
    return;
  }

  try {
    const { data } = await axios.get<MovieSearchResponse>(
      'https://api.themoviedb.org/3/search/movie',
      {
        headers: { Authorization: `Bearer ${token}` },
        params: { query },
      },
    );
    res.status(200).json(data);
  } catch {
    res.status(502).json({ error: 'Unable to fetch movies' });
  }
}
