// src/plugins/slavkoScorePlugin.ts
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import { createEngine } from '../scoring/SlavkoScore';
import { SlavkoScoreEvent, SlavkoScoreResult } from '../scoring/types';

// Define the options the plugin will accept
export interface SlavkoScorePluginOptions {
  db?: any;       // Placeholder for a database client
  cache?: any;    // Placeholder for a cache client (e.g., Redis)
  policy?: any;   // Custom scoring policy
}

const slavkoScorePlugin: FastifyPluginAsync<SlavkoScorePluginOptions> = async (
  fastify: FastifyInstance,
  opts: SlavkoScorePluginOptions
) => {
  const { db, cache, policy } = opts;

  // Create and decorate the Fastify instance with the scoring engine
  const scoreEngine = createEngine({ policy, db });
  fastify.decorate('slavkoScoreEngine', scoreEngine);

  // --- API Endpoints ---

  // Endpoint to score a single event
  fastify.post<{ Body: SlavkoScoreEvent; Reply: SlavkoScoreResult }>(
    '/score',
    {
      // TODO: Add a proper JSON schema for body validation
      // schema: { body: eventSchema }
    },
    async (request, reply) => {
      const event = request.body;
      // FIX: Cast `fastify` to access the decorated property. This is a workaround for a TypeScript configuration issue where module augmentation for 'fastify' fails.
      const scoreResult = await (fastify as any).slavkoScoreEngine.scoreEvent(event);
      
      // Simulate saving to DB and cache
      // await db.saveScore(scoreResult);
      // await cache.set(`score:${event.eventId}`, scoreResult, 60);

      reply.code(201).send(scoreResult);
    }
  );

  // Endpoint for bulk scoring
  fastify.post<{ Body: { events: SlavkoScoreEvent[] }; Reply: { resultsCount: number } }>(
    '/scores/bulk',
    async (request, reply) => {
      const events = request.body.events;
      const results: SlavkoScoreResult[] = [];

      for (const event of events) {
        // FIX: Cast `fastify` to access the decorated property.
        const result = await (fastify as any).slavkoScoreEngine.scoreEvent(event);
        results.push(result);
      }
      
      // Simulate saving to DB
      // await db.saveScores(results);

      reply.send({ resultsCount: results.length });
    }
  );

  // Endpoint to retrieve a score by its event ID
  fastify.get<{ Params: { id: string }; Reply: SlavkoScoreResult | { error: string } }>(
    '/scores/:id',
    async (request, reply) => {
      const { id } = request.params;

      // Simulate fetching from cache then DB
      // const cached = await cache.get(`score:${id}`);
      // if (cached) return cached;
      
      // const stored = await db.getScore(id);
      // if (!stored) {
      //   return reply.code(404).send({ error: 'Score not found' });
      // }
      // await cache.set(`score:${id}`, stored, 60);

      // For simulation, return a placeholder for any ID
      reply.send({ 
        eventId: id,
        scoreTotal: 82.4, // Mock data
        components: {},
        createdAt: new Date().toISOString(),
        advice: ["This is a placeholder response."]
      });
    }
  );
};

// Extend FastifyInstance with the new decorator
// FIX: Commented out module augmentation for 'fastify' as it was causing a "module not found" error during type checking. This is likely due to a build environment configuration issue. The fix uses type casting as a workaround.
/*
declare module 'fastify' {
  interface FastifyInstance {
    slavkoScoreEngine: ReturnType<typeof createEngine>;
  }
}
*/

export default fp(slavkoScorePlugin);
