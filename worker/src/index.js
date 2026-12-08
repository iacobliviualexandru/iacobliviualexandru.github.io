import profile from '../../data/profil.json';
import { handle } from './handler.js';
import { buildRequest, parseResult } from './model.js';

export default {
  async fetch(request, env) {
    return handle(request, env, {
      now: () => new Date(),
      callModel: async ({ text, lang }) => {
        const { model, input } = buildRequest({ text, lang, profile });
        try {
          return parseResult(await env.AI.run(model, input));
        } catch (err) {
          console.error('Workers AI: analiza a esuat', model, err?.message ?? String(err));
          throw err;
        }
      },
    });
  },
};
