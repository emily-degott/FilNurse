# FilNurse — Projektüberblick

Web-App, die die Vermittlung philippinischer Pflegekräfte an deutsche Krankenhäuser end-to-end
abbildet: vom Einreichen der Bewerbungsunterlagen bis zur finalen Entscheidung eines
Krankenhauses. Siehe die vier Meta-Spec-Dateien im Repo-Root für die volle fachliche Grundlage:

- [01-meta-spec-roadmap-zielsetzung.md](01-meta-spec-roadmap-zielsetzung.md) — Vision, Zielgruppen, Roadmap-Phasen
- [02-meta-spec-ux.md](02-meta-spec-ux.md) — drei Rollen-Portale, Kernbildschirme, UX-Prinzipien
- [03-meta-spec-backend.md](03-meta-spec-backend.md) — Domänenmodell, State Machines, API-Grobstruktur
- [04-meta-spec-planung.md](04-meta-spec-planung.md) — Phasenabhängigkeiten, Meilensteine, Definition of Done

Dieser Scaffold deckt **Phase 1** ab (Bewerbungs-Workflow, siehe Roadmap-Spec Abschnitt 7):
Datenmodell, State Machines und API-Skeleton stehen; Business-Logik und UI sind noch nicht
implementiert.

## Repo-Struktur

```
FilNurse/
  apps/
    api/   NestJS-Backend (REST-API, Prisma/PostgreSQL)
    web/   React + Vite Frontend (Phase-0-Scaffold, noch ohne Rollen-UI)
  docker-compose.yml   lokale Dev-Umgebung (Postgres, API, Web)
  .github/workflows/ci.yml   Lint/Test/Build für beide Apps
  01–04-meta-spec-*.md   fachliche Spezifikation (siehe oben)
```

## Tech-Stack-Entscheidungen (Backend-Spec Abschnitt 6, konkretisiert)

Die Backend-Spec lässt zwischen NestJS/FastAPI/Django sowie BullMQ/Celery wählen. Pragmatisch
fixiert für diesen Scaffold:

- **Backend:** NestJS (TypeScript) — passt zu den Decorator-basierten State-Machine- und
  DTO-Patterns, einheitliche Sprache mit dem Frontend.
- **ORM/Migrationen:** Prisma 7 — Schema in [apps/api/prisma/schema.prisma](apps/api/prisma/schema.prisma)
  ist die direkte Übersetzung von Backend-Spec Abschnitt 2 (Domänenmodell) und Abschnitt 3
  (Statusmodell). `npx prisma migrate dev` erzeugt neue Migrationen. Prisma 7 verlangt einen
  Driver-Adapter statt einer reinen Connection-URL im Client — `PrismaService` verwendet
  `@prisma/adapter-pg` ([apps/api/src/prisma/prisma.service.ts](apps/api/src/prisma/prisma.service.ts)).
- **Datenbank:** PostgreSQL 16.
- **Auth:** JWT-Access-Token (`@nestjs/jwt`, 15 min TTL) + rotierender Opaque-Refresh-Token als
  httpOnly-Cookie (30 Tage TTL, Pfad `/auth`, `RefreshToken`-Tabelle, Reuse-Detection via
  Revoke-on-Use). `JwtAuthGuard` (Passport-Strategie, [apps/api/src/auth/jwt.strategy.ts](apps/api/src/auth/jwt.strategy.ts))
  und `RolesGuard` (liest `@Roles(...)`-Metadata) sind aktiv in `nurse`/`hospital`/`operator`-
  Controllern (`@Roles('NURSE'|'HOSPITAL_ADMIN'|'OPERATOR')`); `notifications` nur mit
  `JwtAuthGuard` (alle Rollen, gefiltert auf `req.user.id`). Passwort-Reset ist ein Stub-Flow:
  Token wird gehasht in `PasswordResetToken` gespeichert, der Klartext nur geloggt statt gemailt
  (`TODO(email)` im Code markiert).
- **Background Jobs:** noch nicht eingerichtet (Phase 3, siehe Roadmap-Spec).
- **Dateispeicher:** noch nicht eingerichtet. `Document.fileUrl` ist ein einfacher String-Feld;
  S3-kompatibler Upload-Flow ist eine spätere Implementierungsdetail-Entscheidung.
- **Frontend:** Vite + React + TypeScript + React Router (rollenbasiertes Routing
  `/nurse/*`, `/hospital/*`, `/operator/*`) + Zustand (`useAuthStore`,
  [apps/web/src/auth/auth.store.ts](apps/web/src/auth/auth.store.ts)) + Axios mit Request-/
  Response-Interceptor ([apps/web/src/api/client.ts](apps/web/src/api/client.ts)): Access-Token
  wird nur im Zustand-Store gehalten (nicht in localStorage), bei 401 wird einmalig automatisch
  über `/auth/refresh` (httpOnly-Cookie) erneuert und der Request wiederholt. Die Rolle wird nach
  Login/Refresh per `jwt-decode` aus dem Access-Token gelesen, nicht aus dem Response-Body
  übernommen.

## Offene Punkte, die bewusst NICHT implementiert sind

Diese hängen an externen Klärungen (siehe Planungs-Spec Abschnitt 5) und sind im Code als
`TODO` markiert, nicht stillschweigend entschieden:

- **§ 296 SGB III / Rechtsform der Vermittlung** — beeinflusst evtl. Pflichtfelder/-prozesse.
- **DSGVO / Drittlandtransfer** (Philippinen ↔ EU) — beeinflusst Datenhaltung, Löschkonzept,
  Auftragsverarbeitung. Solange ungeklärt: keine produktiven Nutzerdaten in dieser Umgebung.
- **Finale Pflichtdokument-Liste** vor `visible_to_hospitals` — `DocumentType`-Enum in
  `schema.prisma` ist eine pragmatische Annahme (Zeugnis, Sprachzertifikat, Lebenslauf, Pass,
  Berufslizenz), kein finaler Beschluss.

## Pragmatische Standardentscheidungen (wo die Spec offen war)

- **AuditLog ist Nebenprotokoll, kein Event-Sourcing** (offene Frage Backend-Spec Abschnitt 8):
  `Case.status` / `Match.status` sind die Quelle der Wahrheit; `StatusEvent` protokolliert nur.
  Einfacher zu reasonen über, ausreichend für Phase 1.
- **Mehrere Mitarbeiter pro Klinik:** nicht in v1 (1:1 `User`↔`HospitalProfile`, wie Backend-Spec
  Abschnitt 2 vorschlägt). Erweiterung auf n:1 ist ein späterer, nicht-breaking Schema-Schritt.
- **Monorepo ohne Shared-Package:** `apps/api` und `apps/web` teilen sich aktuell keine
  TypeScript-Typen. Für Phase 1 (kein gemeinsames Such-/State-Modell im Frontend nötig) bewusst
  einfach gehalten; bei Bedarf später ein `packages/shared-types` einziehen.
- **Dokumenten-Upload-Endpoint nimmt eine `fileUrl` entgegen, kein Multipart-Body** — Annahme:
  Client lädt vorher direkt in den Objektspeicher hoch (S3-Presigned-URL-Flow folgt später) und
  reicht nur die resultierende URL ein.
- **Refresh-Token als Opaque-Token (nicht JWT)**: 32 Byte Zufallswert, gehasht (SHA-256) in der
  DB gespeichert, rotierend bei jedem `/auth/refresh`. Einfacher und sicherer zu invalidieren als
  ein selbst-validierendes JWT (kein Blacklisting nötig).
  Zugriff auf Tests/CI ist via `ConfigModule.forRoot({ isGlobal: true })` (lädt `.env` automatisch)
  gelöst — vorher las `PrismaService`/`JwtModule` `process.env` ohne Loader.
- **Prisma-7-generierter Client + Jest**: Der neue `prisma-client`-Generator nutzt `.js`-Import-
  Spezifizierer (TS-„nodenext“-Stil) und einen WASM-Query-Compiler mit dynamischem `import()`.
  Jest braucht dafür `moduleNameMapper` (`.js` → ohne Endung) in beiden Jest-Configs sowie
  `NODE_OPTIONS=--experimental-vm-modules` in den `test`/`test:e2e`-Skripten — sonst schlägt
  jeder Test, der `PrismaService` lädt, beim Modulauflösen bzw. mit „dynamic import callback…“
  fehl.

## Konventionen

- **State Machines:** Erlaubte Übergänge für `CaseStatus`/`MatchStatus`/`DocumentStatus` werden
  ausschließlich in der jeweiligen Service-Schicht validiert, nie durch direktes Setzen des
  Status-Felds von außen (Backend-Spec Abschnitt 4). Noch nicht implementiert — Services werfen
  aktuell `501 Not Implemented` (`src/common/not-implemented.ts`).
- **Pro Rolle ein eigenes API-Modul:** `auth`, `nurse`, `hospital`, `operator`, `notifications` —
  spiegelt die getrennten Portale aus der UX-Spec (Abschnitt 2), keine gemeinsamen "generic CRUD"
  Controller.
- **DTOs validieren mit `class-validator`**, globale `ValidationPipe` mit `whitelist: true` in
  `main.ts` — unbekannte Felder werden verworfen statt durchgereicht.
- **Migrationen:** Schema-Änderungen immer über `npx prisma migrate dev --name <beschreibung>`,
  nie manuell SQL in `prisma/migrations` editieren.

## Lokale Entwicklung

**Mit Docker (sobald installiert):**
```
docker compose up
```
Postgres auf `localhost:5432`, API auf `localhost:3000`, Web auf `localhost:5173`.

**Ohne Docker (wie in dieser Umgebung verwendet, da kein Docker installiert war):**
```
brew services start postgresql@16
cd apps/api && npx prisma migrate dev && npm run start:dev
cd apps/web && npm run dev
```

## Nächste Schritte (siehe Planungs-Spec Abschnitt 8)

1. Vorab-Klärungen (Rechtsform, Pflichtdokumente, DSGVO) extern beantworten.
2. Business-Logik in den Services (State-Machine-Validierung, AuditLog-Erzeugung,
   Notification-Trigger) — ersetzt die aktuellen `notImplemented()`-Stubs.
3. ~~Auth-Implementierung (Passwort-Hashing, JWT-Ausstellung, Guards aktivieren).~~ erledigt:
   Login/Registrierung/Refresh/Logout/Passwort-Reset-Stub für alle drei Rollen, Guards aktiv auf
   allen Modulen, E2E-Tests unter [apps/api/test/auth.e2e-spec.ts](apps/api/test/auth.e2e-spec.ts),
   Login/Registrierung + rollenbasiertes Routing im Frontend.
4. UX-Spec-Bildschirme (Onboarding-Wizard, Status-Dashboard) im `apps/web`-Frontend bauen —
   aktuell nur Platzhalter-Dashboards pro Rolle (`/nurse`, `/hospital`, `/operator`).
5. Echter Mailversand für den Passwort-Reset-Flow (aktuell wird der Token nur geloggt,
   `TODO(email)` in `apps/api/src/auth/auth.service.ts`).
