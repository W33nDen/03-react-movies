import axios from 'axios';
import type { Movie } from '../types/movie';

interface MovieSearchResponse {
  results: Movie[];
}
export interface FetchMoviesParams {
  query: string;
  signal?: AbortSignal;
}

const api = axios.create();

export async function fetchMovies({
  query,
  signal,
}: FetchMoviesParams): Promise<Movie[]> {
  const { data } = await api.get<MovieSearchResponse>('/api/movies', {
    params: { query },
    signal,
  });
  return data.results;
}
