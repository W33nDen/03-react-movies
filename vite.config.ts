import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import moviesHandler from './api/movies.ts';

interface DevRequest {
  method?: string;
  url?: string;
}

interface DevResponse {
  status: (code: number) => DevResponse;
  json: (body: unknown) => void;
}

function getQuery(url: string): Record<string, string> {
  const query: Record<string, string> = {};
  const queryString = url.split('?')[1] ?? '';
  for (const pair of queryString.split('&')) {
    if (!pair) continue;
    const [rawKey, rawValue = ''] = pair.split('=');
    query[decodeURIComponent(rawKey.replace(/\+/g, ' '))] = decodeURIComponent(
      rawValue.replace(/\+/g, ' '),
    );
  }
  return query;
}

function moviesApiPlugin(): Plugin {
  return {
    name: 'movies-api',
    configureServer(server) {
      server.middlewares.use('/api/movies', async (req, res) => {
        const request = req as unknown as DevRequest;
        const response: DevResponse = {
          status(code) {
            res.statusCode = code;
            return response;
          },
          json(body) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(body));
          },
        };
        await moviesHandler(
          { method: request.method, query: getQuery(request.url ?? '/') },
          response,
        );
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const processObject = globalThis as {
    process?: { env?: Record<string, string | undefined> };
  };
  processObject.process ??= { env: {} };
  processObject.process.env ??= {};
  if (env.VITE_TMDB_TOKEN) {
    processObject.process.env.VITE_TMDB_TOKEN = env.VITE_TMDB_TOKEN;
  }

  return {
    plugins: [react(), moviesApiPlugin()],
    envPrefix: 'CLIENT_',
    build: { sourcemap: false },
  };
});
