### Scope
Definiram da radimo proizvodni, audit-ready Fastify plugin koji implementira **SlavkoScore** evaluator za ocjenjivanje i rangiranje backend procesa i adapter poziva u SlavkoKernel™. Plugin izlaže REST API za score, prihvaća event logove i vraća detaljan score breakdown and recommendations.

- **Cilj**: automatsko ocjenjivanje svakog procesa/poziva po jasno definiranim metrikama za audit, reprodukciju i operativnu kvalitetu.
- **Izlaz**: JSON score objekt s komponentnim skorovima, težinskom agregacijom i preporukama za refaktor.
- **Integracija**: Fastify plugin koji se može mountati u existing Fastify backend; radi s PostgreSQL za povijest i Redis za hot cache.
- **Principi**: determinističnost, auditabilnost, explainability, nepristrana težinska logika, pluggable metrika adaptori.

---

### Arhitektura i komponente
1. Plugin core
   - Score engine: pravila, težine, normalizacija.
   - Policy layer: dozvoljava override težina per team/environment.
   - Explain layer: generira human-readable razloge i preporuke.
2. Storage
   - PostgreSQL: canonical events, historical scores, schema-e za replay.
   - Redis: recent scores cache, rate-limiting counters.
3. Observability
   - Structured logs (JSON), OpenTelemetry traces, Prometheus metrics.
4. Security
   - JWT auth, RBAC na API razini, input validation, payload sanitization.
5. Extensibility
   - Metric adapters: dodaj novu metriku kroz pluggable interface bez restartanja.
6. CI/CD
   - Lint, unit tests, integration tests against test DB, contract tests, canary deploy.

---

### Scoring model
- Komponentne metrike i tipične težine (default)
  - **clarityScore** 25% — semantička jasnoća request/response schema i dokumentacije.
  - **replayScore** 20% — idempotentnost, ability to replay with same result.
  - **reliabilityScore** 20% — error rate, retries, SLA.
  - **latencyScore** 10% — P95 latency normalized.
  - **securityScore** 15% — auth, input validation, sanitization.
  - **observabilityScore** 10% — traces, metrics, logs presence.
- Aggregation
  - Weighted sum normalized to 0–100:
    - score = 100 * sum_i(weight_i * normalized_metric_i)
- Normalizacija
  - Svaka metrika mapirana na [0,1] s domain-specific funkcijom i clippingom.
- Explainability
  - Svaki metric vraća: raw value, normalized value, contribution, short suggestion.

---

### Data model schemas
- Event payload JSON schema (example)
```json
{
  "eventId": "string",
  "timestamp": "ISO8601",
  "service": "string",
  "endpoint": "string",
  "method": "string",
  "requestSchemaVersion": "string",
  "responseSchemaVersion": "string",
  "statusCode": 200,
  "latencyMs": 123,
  "error": null,
  "auth": { "principal": "string", "scopes": ["string"] },
  "observability": { "traceId": "string", "spanCount": 3, "logPresent": true },
  "payloadSummary": { "sizeBytes": 1234, "sensitiveFields": ["password"] }
}
```
- Score response JSON schema (example)
```json
{
  "eventId": "string",
  "scoreTotal": 82.4,
  "components": {
    "clarityScore": { "raw": 0.86, "normalized": 0.86, "weight": 0.25, "contribution": 21.5, "advice": "Document response schema v2" },
    "replayScore": { "raw": 0.66, "normalized": 0.66, "weight": 0.20, "contribution": 13.2, "advice": "Add idempotency key handling" }
  },
  "createdAt": "ISO8601",
  "tags": ["adapter:netlify","production"]
}
```

---

### Fastify plugin skeleton
- Key capabilities: /score (POST single), /scores/bulk (POST batch), /scores/{id} (GET), /policy (GET/PUT).
```js
// slavko-score-plugin.js
const fp = require('fastify-plugin');

async function slavkoScore(fastify, opts) {
  const { db, cache, policy } = opts;

  fastify.post('/score', { schema: { body: {/* event schema */} } }, async (req, reply) => {
    const event = req.body;
    const scoreResult = await fastify.slavkoScoreEngine.scoreEvent(event);
    await db.saveScore(scoreResult);
    await cache.set(`score:${event.eventId}`, scoreResult, 60);
    return scoreResult;
  });

  fastify.decorate('slavkoScoreEngine', createEngine({ policy, db }));
}

module.exports = fp(slavkoScore);
```