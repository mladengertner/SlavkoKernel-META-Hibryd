Arhitektura na razini sustava
Komponenta	Preporuka	Zašto
API‑gateway
‑ Fastify (ili NestJS) + OpenAPI v3 spec → automatska generacija klijenata.
‑ Rate‑limit (token‑bucket) + IP‑allowlist na gateway‑u.
Jednostavan, ultra‑brz, i lako integrira middleware za autentikaciju i metricse.
Hybrid‑AI Engine
‑ Adapter pattern – jedan adapter za Google AI Studio (REST), drugi za Ollama (local), treći za V0.dev (WebSocket).
‑ Prompt‑router odlučuje koji provider dobiva zahtjev na temelju features, temperature, seed, task_type.
Omogućuje “best‑of‑both‑worlds”: low‑latency lokalni model + premium LLM‑kapaciteti kada je potrebno.
Cache‑layer
‑ Redis (TTL = 5‑15 min) za prompt → response hash.
‑ ETag / If‑None‑Match HTTP‑cache‑control za GET‑endpointe (/metrics, /health).
Smanjuje trošak tokena i latenciju, a cache‑invalide se automatski kada promijeniš seed ili modelVersion.
Task‑Orchestrator
‑ BullMQ (Redis‑based) za asinkrone “long‑run” zadatke (code‑gen, large‑image, audio‑synth).
‑ WebSocket kanali (socket.io ili native WS) za progress streaming prema frontendu.
Korisnici vide “Thinking…” i mogu otkazati zadatak, a backend ostaje responzivan.
Database
‑ PostgreSQL (Neon / Supabase) za persistiranje: prompt‑metadata, provenance, user‑settings, audit‑log.
‑ JSONB kolona za fleksibilne sheme (output‑schema, model‑params).
SQL‑moć za analitiku, a JSON‑flexibilnost za promjenjive AI‑sheme.
Observability
‑ Prometheus (/metrics) + Grafana dash‑board.
‑ Pino → Elastic / Loki za strukturirane logove.
‑ OpenTelemetry‑instrumentacija za tracing kroz sve adaptere.
Jednostavno otkrivanje uskih grla i auditiranje promjena modela.
CI / CD
‑ GitHub Actions: lint → test → build → docker‑publish → Vercel (frontend).
‑ Semantic‑release za automatsko verzioniranje (v4.1.0).
‑ Dependabot za sigurnosne ažuriranja.
Brz feedback loop, sigurnost i bez‑rukovanja verzijama.
Infrastructure
‑ Docker‑Compose za lokalni dev (backend + frontend + redis + postgres).
‑ Kubernetes (GKE / DigitalOcean) za prod: Helm‑chart → autoscaling, Pod‑disruption‑budget, Network‑Policies.
Lako skalirati horizontalno (npr. 10 k RPS) i primijeniti Zero‑downtime deploye.
Auth / RBAC
‑ JWT (HS256/RS256) + Refresh‑Tokens.
‑ OAuth2‑Proxy za SSO (Google, GitHub).
‑ Scope‑based ACL (chat:read, admin:metrics, model:push).
Sigurna granica između javnih i internih endpointova.
Frontend
‑ Vite + React‑18 + TypeScript (kao u frontend folderu).
‑ TanStack Query za data‑fetching + caching.
‑ React‑Flow za vizualizaciju “Prompt‑pipeline”.
‑ Framer Motion za “Thinking wave” animacije.
Performant UI, podijeljena logika (prompt‑builder, streaming‑viewer, audit‑log).
2Hybrid-AI Engine – detaljni dizajn
Korak	Opis	Implementacija
1️⃣ Prompt normalisation
- Ukloni duplicate whitespace, escape JSON‑stringe, dodaj seed i timestamp u metadata.
src/engine/promptNormalizer.ts – pure‑function.
2️⃣ Provider selection
- Ako features sadrži bolt → Google‑Bolt.
- Ako model === local → Ollama.
- Ako task_type === audio → V0.dev WebSocket.
src/engine/router.ts – switch‑case + config‑driven matrix (providers.yaml).
3️⃣ Call abstraction
- interface AIProvider { generate(request: AIRequest): Promise; }
- Svaki provider implementira ovu sučeljnu klasu (GoogleProvider, OllamaProvider, V0Provider).
OOP‑stil, lako test‑abilno (mock‑provider).
4️⃣ Streaming fallback
- Ako provider vraća stream (Google Bolt, V0dev), proslijedi do WebSocket klijenta.
- Ako ne, “chunk‑wrap” rezultat u streaming‑frame (pino‑logger).
src/engine/streamAdapter.ts – async generator.
5️⃣ Provenance injection
- Nakon generacije, dodaj model, temperature, seed, commitHash, timestamp.
src/engine/provenance.ts – pure‑function, izvršava se prije slanja natrag.
6️⃣ Error‑wrapping
- Svaki provider baci AIError → handler vraća {error: "...", details: "...", provenance: {...}}.
Globalni errorHandler middleware (Fastify).
3CI / CD – “Zero‑Risk” pipeline
.github/workflows/ci.yml
yaml

name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run test -- --coverage

  build-push:
    needs: lint-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - name: Docker Build & Push
        uses: docker/build-push-action@v5
        with:
          context: ./server
          tags: ghcr.io/your-org/slavko-kernel-server:${{ github.sha }}
          push: true
      - name: Deploy to Vercel (frontend)
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: ./frontend
4Security & Compliance
Oblik	Mjere
API‑auth
‑ JWT‑signatura (RS256) + Refresh‑Token rotacija.
‑ Scope‑based ACL (chat‑read, chat‑write, admin‑metrics).
Secrets
‑ HashiCorp Vault / GitHub Secrets za GOOGLE_API_KEY, V0DEV_API_KEY, OLLAMA_TOKEN.
‑ Never commit .env – .gitignore siguran.
Input‑sanitisation
‑ Strict JSON‑schema validation (AJV) na svakom ulazu (prompt, diff, commitHash).
‑ Escape all user-generated code before insertion in prompts (prevent prompt‑injection).
Data‑Retention
‑ Audit‑log u PostgreSQL (audit_events tablica) čuva userId, promptHash, model, timestamp 90 dana.
‑ GDPR‑export endpoint ( /user/export ).
Rate‑limit
‑ Fastify‑rate‑limit → 10 req/s per IP, burst = 20.
Transport
‑ HTTPS everywhere (Vercel & Cloudflare edge).
‑ HSTS, CSP (script-src 'self' https://cdn.jsdelivr.net), X‑Frame‑Options.
Vulnerability Scanning
‑ Trivy scan of Docker images on every PR.
‑ OWASP Dependency‑Check za Node‑pakete.
Model‑access audit
‑ Log every external LLM‑call with modelVersion i tokenCount.
5Performance & Scaling
Bottleneck	Optimizacija
LLM latency
‑ Cache (Redis) on prompt‑hash.
‑ Hybrid routing: prvi 80 % low‑latency zahtjeva šalji na Ollama; kritični/large‑context na Google.
‑ Pre‑warm local model dokerom (docker run –rm –gpus all …).
WebSocket broadcast
‑ Redis Pub/Sub za horizontal scaling of WS workers.
‑ Keep‑alive ping/pong → detect dead clients.
DB‑load
‑ Read‑replicas for audit‑log queries.
‑ Batch inserts (INSERT … VALUES …) za high‑throughput logging.
‑ Use TimescaleDB extension for time‑series (metrics).
CPU‑bound image/audio
‑ Off‑load heavy generation (e.g. Diff‑users, audio‑synth) to GPU‑workers (K8s node‑pool with Nvidia).
Cold‑start
‑ Maintain at least 2 warm pods for each provider service (Google‑proxy, Ollama‑wrapper).
6Developer Experience (DX)
Monorepo (/server, /frontend, /shared) + pnpm workspaces – jedinstveni lockfile.
TypeScript‑first – od shared/types generira se OpenAPI i GraphQL tipovi.
Storybook za UI‑komponente (HeroLiveDemo, PromptBuilder, StreamingViewer).
Pre‑commit hooks (husky) – eslint, prettier, lint‑staged.
Live‑reloading – nodemon + vite HMR.
Docs – mkdocs ili Docusaurus automatski iz README, API‑spec, CONTRIBUTING.
7Roadmap – “Moćni” featurei (Q2 2025)
Quarter	Feature	Benefit
Q2‑2025
Hybrid‑LLM Orchestrator – real‑time cost‑aware routing (token‑price API).
Smanjuje trošak za 30 % uz očuvanje kvalitete.
Q3‑2025
Self‑Hosted Model Marketplace – docker‑registry za korisničke Ollama‑model.
Omogućuje kupcima da “zakorače” u vlastite fine‑tuned modele.
Q4‑2025
GraphQL‑gateway + subscriptions za prompt‑progress.
Jednostavniji front‑end kod, real‑time UI bez custom WS.
2026
AI‑driven CI – model‑generated test‑cases + auto‑fix PR‑diff.
Značajno ubrzava razvojni ciklus.
2026+
Zero‑Trust Zero‑Latency Edge – Cloudflare Workers + WebAssembly‑based LLM (tiny‑model) za instant autocomplete.
Korisnik vidi rezultat u < 30 ms, čak i offline.
8Što ti odmah možeš napraviti u repo‑u
bash

# 1. Dodaj folder `shared` s tipovima i OpenAPI generatorom
mkdir -p shared/types && npx swagger-cli bundle ./server/openapi.yaml -o ./shared/types/api.d.ts

# 2. Implementiraj `src/engine/router.ts` po gornim pravilima
# 3. Uredi Docker-compose:
docker-compose.yml
yaml

version: "3.9"
services:
  api:
    build: ./server
    env_file: ./server/.env
    ports: ["4000:4000"]
    depends_on: [redis, db]
  frontend:
    build: ./frontend
    ports: ["5173:5173"]
    depends_on: [api]
  redis:
    image: redis:7-alpine
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: slavko
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
9Kratki check‑list prije prod deploya
ALL endpointi imaju OpenAPI i AJV‑validated ulaz.
Prometheus metrika – process_cpu_seconds_total, http_requests_total, ai_provider_latency_seconds.
Pino → gcp.logging (ili Loki) za json‑logove.
JWT potpisan RSA‑256, kid iz JWKS endpointa.
Health‑checks (/healthz, /ready) i liveness probne skripte.
Docker image skeniran (Trivy) i signed (cosign).
Canary – 5 % prometa na v4-canary prije puno skaliranje.
10Zaključak
Modularni “adapter‑based” hybrid AI engine

fleksibilnost u izboru modela.

Cache + async queue + WS streaming

najbolja latencija i skalabilnost.

Strong‑type shared library + OpenAPI

izbjegavanje schema‑drift‑a.

Obsidi‑first CI/CD

sigurnost, brzinu i automatsko rollback.

Security‑by‑design

kompatibilnost s GDPR/PCI.

Primijeni ove smjernice, a SlavkoKernel v4 postaće visoko‑performantan, siguran i lako proširiv – savršen temelj za buduće AI‑driven proizvode. 🚀