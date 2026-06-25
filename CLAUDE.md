# FilNurse — Projektüberblick

Web-App, die die Vermittlung philippinischer Pflegekräfte an deutsche Krankenhäuser end-to-end
abbildet: vom Einreichen der Bewerbungsunterlagen bis zur finalen Entscheidung eines
Krankenhauses. Siehe die vier Meta-Spec-Dateien im Repo-Root für die volle fachliche Grundlage:

- [01-meta-spec-roadmap-zielsetzung.md](01-meta-spec-roadmap-zielsetzung.md) — Vision, Zielgruppen, Roadmap-Phasen
- [02-meta-spec-ux.md](02-meta-spec-ux.md) — drei Rollen-Portale, Kernbildschirme, UX-Prinzipien
- [03-meta-spec-backend.md](03-meta-spec-backend.md) — Domänenmodell, State Machines, API-Grobstruktur
- [04-meta-spec-planung.md](04-meta-spec-planung.md) — Phasenabhängigkeiten, Meilensteine, Definition of Done

Dieser Stand deckt **Phase 1** ab (Bewerbungs-Workflow, siehe Roadmap-Spec Abschnitt 7):
Datenmodell, API und die drei Rollen-Portale (Hospital/Operator/Agency) im Frontend sind
funktionsfähig implementiert, nicht mehr nur Skelett/Platzhalter.

## RA 8042 Compliance

*Stand: 2026-06-21 — bindende rechtliche Grundannahme für die Plattform-Architektur, kein
optionales Designprinzip. Volle Begründung: [07-meta-spec-saas-multitenancy.md](07-meta-spec-saas-multitenancy.md) Abschnitt 6.*

FilNurse tritt **nicht als Arbeitsvermittler oder Recruiter** auf. Die Plattform ist
ausschließlich ein **B2B-SaaS-CRM-Werkzeug** für DMW-lizenzierte philippinische
Vermittlungsagenturen, die nach dem *Migrant Workers and Overseas Filipinos Act* (Republic Act
No. 8042), insbesondere Section 6, für die Anbahnung und Durchführung der Auslandsvermittlung
philippinischer Pflegekräfte verantwortlich bleiben. Daraus folgt für jede Implementierung:

1. **Keine Selbstregistrierung von Pflegekräften** — kein `NURSE`-Useraccount, kein
   Self-Signup-Flow. Kandidaten existieren nur als CRM-Datensatz (`NurseProfile`) innerhalb der
   Mandantenwelt einer Agentur.
2. **Keine direkte Sicht der Klinik auf Kandidatendaten** — kein Endpunkt im `hospital`-Modul
   liefert je echte `NurseProfile`-Felder zurück.
3. **Kein direkter Kontakt Pflegekraft↔Klinik über die Plattform** — jede Kommunikation läuft
   über die vermittelnde Agentur als verantwortliche CRM-Verwalterin.
4. **Agenturen bleiben die rechtlich verantwortliche Vermittlungsstelle** — FilNurse prüft im
   Agentur-Onboarding nur kaufmännische Plausibilität, keine rechtliche Lizenzgarantie.
5. **Keine Agentur-Selbstregistrierung** — das öffentliche `POST /auth/register` vergibt
   ausschließlich `HOSPITAL_ADMIN` ([apps/api/src/auth/dto/register.dto.ts](apps/api/src/auth/dto/register.dto.ts)
   hat bewusst kein `role`-Feld). Agentur-Accounts entstehen nur über `POST /agency`
   (Operator-only, `agency.service.ts`: `createAgency`), Operator-Accounts nur per Seed-Skript.

Jede künftige Funktionserweiterung muss gegen diese fünf Punkte geprüft werden, bevor sie
umgesetzt wird.

## Repo-Struktur

```
FilNurse/
  apps/
    api/   NestJS-Backend (REST-API, Prisma/PostgreSQL)
    web/   React + Vite Frontend (Rollen-Portale für Hospital/Operator/Agency)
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
  `JwtAuthGuard` (alle Rollen, gefiltert auf `req.user.id`). Passwort-Reset: Token wird gehasht in
  `PasswordResetToken` gespeichert, der Klartext per `MailerService.sendPasswordResetMail`
  versendet — echter Versand über **Resend** sobald `RESEND_API_KEY` gesetzt ist
  ([apps/api/src/mailer/mailer.service.ts](apps/api/src/mailer/mailer.service.ts)); ohne Key
  (lokale Entwicklung/CI) automatischer Ethereal-SMTP-Fallback wie zuvor, Preview-Link im
  Server-Log.
- **Background Jobs:** noch nicht eingerichtet (Phase 3, siehe Roadmap-Spec).
- **Dateispeicher:** Cloudflare R2 (S3-kompatibel) über `@aws-sdk/client-s3` +
  `s3-request-presigner` — `POST /upload-url` ([apps/api/src/upload/](apps/api/src/upload/))
  liefert eine 5 Minuten gültige Presigned-PUT-URL plus die resultierende öffentliche `fileUrl`;
  der Client lädt direkt zu R2 hoch (kein Multipart-Body am NestJS-Server), siehe
  [apps/web/src/lib/upload.ts](apps/web/src/lib/upload.ts). Erlaubte Typen: PDF/JPG/PNG/WEBP,
  max. 10 MB (clientseitig validiert). Ohne `R2_*`-Env-Vars funktioniert der Endpoint nicht —
  für die Beta sind diese verpflichtend zu setzen (kein Ethereal-artiger Fallback wie beim Mailer).
- **Frontend:** Vite + React + TypeScript + React Router (rollenbasiertes Routing
  `/hospital/*`, `/operator/*`, `/agency/*`) + Zustand (`useAuthStore`,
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
- **Dokumenten-Upload-Endpoint nimmt eine `fileUrl` entgegen, kein Multipart-Body** — Client lädt
  vorher direkt zu Cloudflare R2 hoch (S3-Presigned-URL-Flow, `POST /upload-url`) und reicht nur
  die resultierende öffentliche URL ein.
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

- **State Machines:** `CaseStatus`/`DocumentStatus` werden direkt vom Service-Layer gesetzt, kein
  eigenes Gate. Der Operator hat laut Backend-Spec Abschnitt 4 Override-Rechte für alle
  Statuswechsel (`operator.service.ts`: `updateCaseStatus`/`reviewDocument`, schreibt
  `StatusEvent` mit `actorId`); die Agentur kann den Case-Status ihrer eigenen Cases ebenfalls
  frei setzen (Kanban-Dropdown, `agency.service.ts`). `MatchStatus` wird über drei Endpunkte
  gesetzt: Agentur erzeugt Matches mit `status: 'proposed'` (`agency.service.ts`:
  `proposeMatch`/`listMatchesForCase`/`withdrawMatch`), Operator entscheidet über
  `accepted`/`rejected` (`operator.service.ts`: `updateMatchStatus`). RA-8042-Leitplanke:
  `hospital.service.ts`: `listMatches` liefert nur Status/Agenturname/aggregierte
  `candidateCount`, nie ein `NurseProfile`-Feld.
- **Pro Rolle ein eigenes API-Modul:** `auth`, `agency`, `hospital`, `operator`, `notifications` —
  spiegelt die getrennten Portale aus der UX-Spec (Abschnitt 2), keine gemeinsamen "generic CRUD"
  Controller. Es gibt kein `nurse`-Modul (RA-8042-Pivot, siehe oben).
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
cd apps/api && npx prisma migrate dev && npx prisma db seed && npm run start:dev
cd apps/web && npm run dev
```

`npx prisma db seed` legt den initialen Operator-Admin-Account an (`admin@filnurse.com` /
`FilNurse2024!`) — siehe [apps/api/README.md](apps/api/README.md#datenbank-seed).

## Nächste Schritte (siehe Planungs-Spec Abschnitt 8)

1. Vorab-Klärungen (Rechtsform, Pflichtdokumente, DSGVO) extern beantworten.
2. ~~Business-Logik in den Services (AuditLog-Erzeugung, Notification-Trigger) — ersetzt die
   `notImplemented()`-Stubs.~~ erledigt: `operator.service.ts` (`getReviewQueue`,
   `reviewDocument`, `updateCaseStatus`, `getAuditLog`) und `notifications.service.ts`
   implementiert, `apps/api/src/common/not-implemented.ts` entfernt.
3. ~~Auth-Implementierung (Passwort-Hashing, JWT-Ausstellung, Guards aktivieren).~~ erledigt:
   Login/Registrierung (Double-Opt-In per E-Mail-Verifikation)/Refresh/Logout/Passwort-Reset für
   alle drei Rollen, Guards aktiv auf allen Modulen, E2E-Tests unter
   [apps/api/test/auth.e2e-spec.ts](apps/api/test/auth.e2e-spec.ts), Login/Registrierung +
   rollenbasiertes Routing im Frontend.
4. UX-Spec-Bildschirme (Onboarding-Wizard, Status-Dashboard) im `apps/web`-Frontend weiter
   ausbauen — Rollen-Dashboards für `/hospital`, `/operator`, `/agency` existieren bereits mit
   echten API-Calls; Case-Detailansichten (manueller Statuswechsel, Audit-Log-Anzeige) fehlen
   noch (Client-Funktionen `updateOperatorCaseStatus`/`getCaseAuditLog` in
   [apps/web/src/api/operator.ts](apps/web/src/api/operator.ts) liegen bereit).
5. ~~Echter Mailversand für den Passwort-Reset-Flow.~~ erledigt — `MailerService` verschickt über
   Resend (Ethereal nur noch als Fallback ohne `RESEND_API_KEY`).
6. ~~Echter Dateispeicher für Dokument-Uploads.~~ erledigt — Cloudflare R2 via Presigned-URL-Flow
   (`POST /upload-url`), Frontend lädt Kandidaten-Dokumente direkt als Datei hoch statt eine
   URL einzutippen.
7. ~~Deployment-Vorbereitung (CORS-Fix, Agentur-Registrierungsschutz, Railway/Vercel-Config,
   README).~~ erledigt — siehe [README.md](README.md) für die manuellen Setup-Schritte
   (Railway/Vercel-Accounts, Env-Vars, Resend/R2-Setup, Seed-Lauf).
