/**
 * Worker entry. The Workers runtime treats every export of this module as an entrypoint,
 * so it exports the handler only; routing and logic live in ./app.ts.
 */
import { type Env, handle } from './app';

export default {
  fetch: (req, env, ctx) => handle(req, env, ctx),
} satisfies ExportedHandler<Env>;
