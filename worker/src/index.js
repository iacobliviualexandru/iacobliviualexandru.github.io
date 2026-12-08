import Anthropic from '@anthropic-ai/sdk';
import profile from '../../data/profil.json';
import { handle } from './handler.js';
import { buildRequest, parseResult } from './claude.js';

export default {
  async fetch(request, env) {
    return handle(request, env, {
      now: () => new Date(),
      callClaude: async ({ text, lang }) => {
        try {
          const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
          return parseResult(await client.messages.create(buildRequest({ text, lang, profile })));
        } catch (err) {
          if (err instanceof Anthropic.RateLimitError) console.error('Anthropic: limita de cereri');
          else if (err instanceof Anthropic.AuthenticationError) console.error('Anthropic: cheie invalida');
          else if (err instanceof Anthropic.APIError) console.error('Anthropic: eroare API', err.status);
          throw err;
        }
      },
    });
  },
};
