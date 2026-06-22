# FilNurse — Launch-Readiness-Report

*Stand: 2026-06-22. Vollständiger Code-Audit über `apps/api` und `apps/web`, Phase 1–6 wie angefordert.*

## Zusammenfassung der Methode

- Build/Lint/Typecheck für beide Apps ausgeführt (`tsc --noEmit`, `eslint`, `npm run build`) — alle grün.
- `npm test` (API) ausgeführt — 1 Suite, 1 Test (trivialer `AppController`-Test) + ein solides `auth.e2e-spec.ts` mit 11 Szenarien. **Keine Tests** für `agency`/`hospital`/`operator`-Services.
- Alle Controller auf Guards/Roles geprüft (grep + manuelle Sichtung).
- Alle Frontend-Seiten auf Loading/Error/Empty-State geprüft.
- RA-8042-Grenze (kein `NurseProfile`-Datenleck an Hospital-Endpunkte) verifiziert: **sauber**, nur aggregierte `candidateCount`.
- Live-Smoke-Test einiger neuer Endpunkte gegen laufende lokale API (aus vorheriger Session, Dokument-Tracking-Feature) — nicht Teil dieses Audits, aber als funktionierend bestätigt.

---

## Abschnitt A — Zwingend vor Launch (P0)

| # | Punkt | Befund | Aufwand |
|---|---|---|---|
| 1 | **Matching Kandidat↔Klinik ist nicht implementiert** | `Match`-Model existiert im Schema (`schema.prisma:665`), aber es gibt **kein** `match.service.ts`, **keinen** Controller, **keinen** Endpunkt. Eine Agentur kann einen Case auf Status `matched` setzen, aber es gibt keinen Mechanismus, der ihn mit einer konkreten Klinik verknüpft. Der im Auftrag genannte Kern-Workflow "Case anlegen → Status durchlaufen → **Klinik zuordnen**" ist damit strukturell nicht möglich. | **L** |
| 2 | **Agentur sieht eingehende Klinik-Anfragen nicht** | Backend ist vollständig fertig (`GET/PATCH /agency/inquiries`, `apps/web/src/api/agency.ts` hat `listAgencyInquiries`/`updateAgencyInquiry`), aber **keine** Seite/Route im Frontend ruft diese Funktionen je auf. Eine Klinik kann eine Anfrage senden (`HospitalInquiriesPage`), aber die Agentur hat keine Möglichkeit, sie zu sehen oder zu beantworten. | **M** |
| 3 | **Kein echter Dokumenten-Upload** | `Document.fileUrl` erwartet eine fertige URL; es gibt **keinen** `<input type="file">`/Presigned-URL-Flow irgendwo im Frontend. Eine reale Agentur hat keine vorab gehostete Datei mit öffentlicher URL — das Kernfeature "Dokumente hochladen" ist für echte Nutzer faktisch unbenutzbar. | **L** |
| 4 | **Passwort-Reset täuscht den Nutzer** | `ForgotPasswordPage.tsx` zeigt "wir haben einen Link geschickt", aber `auth.service.ts:246` markiert den Reset-Token explizit als `TODO(email)` — nur serverseitig geloggt, kein echter Mailversand (anders als bei der E-Mail-Verifikation, die bereits über Ethereal-SMTP läuft). Ein Beta-Nutzer, der sein Passwort vergisst, ist ausgesperrt und bekommt eine falsche Erfolgsmeldung. | **S–M** |
| 5 | **Login-Endpoint ohne dediziertes Brute-Force-Throttling** | `/auth/login` hat kein `@Throttle`-Override, läuft nur mit dem großzügigen globalen Default (60 Requests/Min, `app.module.ts:20`). `/auth/register` und Account-Löschung sind bewusst strenger gedrosselt — Login fehlt das Äquivalent. | **S** |
| 6 | **Unsicherer Default-JWT-Secret als Fallback** | `JWT_SECRET ?? 'dev-only-secret-change-me'` in `auth.module.ts` und `jwt.strategy.ts` — falls die Env-Variable in einer echten Deployment-Umgebung vergessen wird, startet die App trotzdem mit einem öffentlich bekannten Secret statt zu crashen. | **S** |
| 7 | **Kein `/health`-Endpoint** | Für jedes Hosting/Orchestrierungs-Setup (Load Balancer, Render/Fly/Railway-Healthchecks, Docker-Healthcheck für den API-Container) zwingend. Aktuell nur `GET /` (Hello-World-Text). | **S** |
| 8 | **Zwei `HospitalProfilePage`/`HospitalDashboard`-Ladevorgänge ohne `.catch()`** | `useEffect` lädt Profil/Requirements per `.then().finally()` ohne Fehlerbehandlung — bei einem 401/500 bleibt die Seite stillschweigend leer, kein Fehlertext für den Nutzer. Direkter Verstoß gegen die in Phase 3 geforderte Error-State-Prüfung. | **S** |
| 9 | **Operator hat keine Case-Detailansicht** | API-Client-Funktionen `updateOperatorCaseStatus`/`getCaseAuditLog` existieren (`apps/web/src/api/operator.ts`), werden aber von keiner Komponente aufgerufen. Der Operator sieht nur eine read-only Liste aller Cases — der in Phase 2 geforderte Workflow-Punkt "Alle Cases systemweit einsehen" ist nur zur Hälfte erfüllt (sehen ja, Audit-Log/Status-Override nein). | **M** |
| 10 | **Kein gemeinsames Shared-Types-Package → laufendes Drift-Risiko** | Bereits einmal real aufgetreten (siehe Abschnitt D) und in dieser Session gefixt; ohne strukturelle Lösung wird jedes neue Backend-Enum/-Feld erneut manuell im Frontend nachgezogen werden müssen — ein wiederkehrendes Launch-Risiko, kein einmaliger Bug. | **M** (Setup), danach laufend reduziert |

**Geschätzter Gesamtaufwand P0: ca. 12–18 Tage** (dominiert von #1 Matching und #3 Datei-Upload).

---

## Abschnitt B — Wichtig, aber nicht blockierend (P1)

- **Unit-/Service-Tests für `agency`/`hospital`/`operator`** — aktuell nur E2E-Coverage für Auth. Die komplexe neue Logik (`computeCandidateStageProgress`, `getDocumentWarnings`, Case-State-Machine) hat keine einzige automatisierte Prüfung.
- **Bundle-Splitting** — `index-*.js` liegt bei 635 kB (191 kB gzip), Vite warnt explizit. `react-router-dom`, `recharts`-artige Abhängigkeiten (falls vorhanden) oder Rollen-Bundles per `React.lazy()` nach Rolle (`/agency/*`, `/hospital/*`, `/operator/*`) trennen.
- **`apps/web/.env.example` fehlt** (nur `apps/api/.env.example` vorhanden) — kleine Lücke für neue Mitwirkende.
- **Kein Root-`README.md`** — `CLAUDE.md` deckt das funktional ab, ist aber kein Onboarding-Dokument für Menschen ohne Claude-Code-Kontext.
- **`robots.txt`/`sitemap.xml`** fehlen für die öffentlichen Marketing-Seiten (`/`, `/service`, `/pricing`).
- **Inkonsistenz im Dokument-Upload-Formular**: Das alte Formular in `AgencyCandidatesPage.tsx` (Drawer) bietet nur `type`/`fileUrl`/`expiresAt`, das neue auf `/agency/candidates/:id` zusätzlich `issuedAt`/`notes` — beide Wege existieren parallel und sollten konsolidiert werden, sobald der echte Upload-Flow (P0 #3) kommt.
- **Rate-Limiting nur auf Schreib-Endpunkten der Account-Hygiene** — Such-/Listen-Endpunkte (`GET /agency/candidates`, `GET /operator/cases` etc.) haben kein spezifisches Limit über das globale Default hinaus; für einen öffentlichen Beta-Launch ausreichend, für Skalierung zu prüfen.

---

## Abschnitt C — Ausbau-Ideen (P2/P3)

### Vom Auftrag vorgegebene Ideen — bewertet

| Feature | Nutzen | Aufwand | Empfehlung | Begründung |
|---|---|---|---|---|
| E-Mail-Benachrichtigungen bei Case-Statuswechsel | hoch | M | **P1** | Bestätigt — `MailerService`/Ethereal-Infrastruktur existiert bereits aus dem E-Mail-Verifikations-Flow, lässt sich direkt wiederverwenden. Geringerer Aufwand als ursprünglich angenommen, da Versand-Pipeline schon da ist. |
| PDF-Vertragsgenerator (Agentur↔Klinik) | hoch | L | **P2** | Bestätigt — sinnvoll, aber erst nachdem das Matching (P0 #1) überhaupt existiert; baut direkt darauf auf. |
| Stripe SaaS-Abo | kritisch für Revenue | L | **P1** | Bestätigt als P1, aber **nach** den P0-Punkten — ohne funktionierendes Matching/Inquiries/Upload gibt es noch kein zahlungswürdiges Produkt. |
| Messaging-System Agentur↔FilNurse↔Klinik | mittel | L | **P2** | Bestätigt. Das `Inquiry`-Modell (P0 #2) ist faktisch eine Form von asynchronem Messaging — erst dessen Frontend-Lücke schließen, bevor ein separates Messaging-System gebaut wird. |
| Kandidaten-Fortschrittsbericht als PDF | mittel | M | **P2** | Bestätigt. |
| Operator Analytics-Dashboard | mittel | M | **P2** | Bestätigt — `OperatorDashboard.tsx` hat bereits Listen für Agenturen/Kliniken/Cases/Invoices; Aggregation zu Kennzahlen ist eine natürliche Erweiterung. |
| Automatische Erinnerungen bei ablaufenden Docs | hoch | M | **P1** | Bestätigt — `getDocumentWarnings()` (aus dieser Session) liefert bereits die Datengrundlage (`expiring_soon`/`expired`); fehlt nur noch ein Scheduler/Cron + E-Mail-Versand. Niedrig hängende Frucht. |
| Bundesland-spezifische Anerkennungsbehörden-DB | mittel | S | **P1** | Bestätigt. |
| Öffentliche Agentur-Profilseite | niedrig | M | **P3** | Bestätigt. |
| Mehrsprachige Kandidaten-Exportberichte (DE/EN/FIL) | mittel | M | **P2** | Bestätigt — `i18n`-Infrastruktur (`de.ts`/`en.ts`) existiert bereits, FIL wäre eine dritte Locale-Datei nach demselben Muster. |

### Eigene Funde aus dem Code-Review (halb implementiert, lohnt Vervollständigung)

- **`Match`-Model ohne Service** (siehe P0 #1) — kein Ausbau, sondern fehlendes Kernfeature, aber technisch eine "halbe Implementierung": das Datenmodell wurde fertig durchdacht (inkl. `MatchStatus`, `StatusEvent`-Relation), nur die Service-Schicht fehlt komplett.
- **`agency/inquiries`-API ohne UI** (siehe P0 #2) — exakt der gleiche Befund: Backend fertig, Frontend fehlt vollständig.
- **Operator `getCaseAuditLog`/`updateOperatorCaseStatus` ohne UI** (siehe P0 #9) — API-Client-Code wurde offensichtlich vorbereitet ("liegen bereit", siehe Kommentar in `apps/web/src/api/operator.ts:200`), aber nie an eine Komponente angeschlossen.
- **Notifications-Modul ohne sichtbaren Frontend-Eingang**: `apps/api/src/notifications` ist implementiert und guarded, aber es gibt keine Glocke/kein Badge im Header, das ungelesene Notifications anzeigt — die Backend-Arbeit wird aktuell von niemandem im Frontend konsumiert.
- **`recognitionStatus`/`adaptationMeasureRequired` (fachliches Anerkennungsergebnis) vs. `recognitionApplicationStatus` (Verfahrensstatus, aus dieser Session)**: beide Felder existieren jetzt parallel im Modell, aber nirgends im UI wird das fachliche Ergebnis (`FULL`/`PARTIAL`/`IN_PROGRESS`) tatsächlich angezeigt oder gepflegt — nur der neue Verfahrensstatus hat eine UI. Lohnt sich, in der Kandidaten-Detailseite zu ergänzen.

---

## Abschnitt D — Bekannte technische Schulden

Bewusst vereinfachte Entscheidungen aus `CLAUDE.md`, die vor einem Scale-Up (nicht vor der Beta) überarbeitet werden sollten:

1. **Kein `packages/shared-types`** — Frontend und Backend deklarieren Enum-/Typ-Shapes unabhängig neu. Hat in dieser Session bereits zu einem realen, stillen Bug geführt (`apps/web/src/api/agency.ts`'s `DocumentType` enthielt frei erfundene UPPER_CASE-Werte, die nie mit dem echten snake_case-Backend-Enum übereinstimmten — die komplette Dokumenttyp-Zuordnung in der Checkliste war dadurch in Produktion wirkungslos, bis es in dieser Session entdeckt und gefixt wurde).
2. **Kein S3/Objektspeicher-Anbindung** — `Document.fileUrl` ist ein einfacher String (siehe P0 #3).
3. **Kein echter Mailversand für Passwort-Reset** — nur Ethereal-Log (siehe P0 #4); E-Mail-Verifikation hat dagegen bereits echten Versand.
4. **1:1 `User`↔`HospitalProfile`** — keine Mehrfach-Mitarbeiter-Unterstützung pro Klinik (bewusste v1-Vereinfachung laut Spec).
5. **`AuditLog` als Nebenprotokoll, kein Event-Sourcing** — `Case.status`/`Match.status` bleiben Quelle der Wahrheit, `StatusEvent` nur Protokoll. Für die aktuelle Größe ausreichend.
6. **Refresh-Token als Opaque-Token statt JWT** — bewusste, sicherheitsfreundliche Entscheidung, keine Schuld, aber dokumentiert hier zur Vollständigkeit.
7. **§ 296 SGB III und DSGVO-Drittlandtransfer (Philippinen↔EU) ungeklärt** — laut `CLAUDE.md` explizit offen; **es dürfen aktuell keine produktiven Nutzerdaten** in dieser Umgebung gespeichert werden, bis diese Punkte rechtlich geklärt sind. Das ist real blockierend für einen Launch mit echten Personendaten, unabhängig vom technischen Stand — sollte parallel zur P0-Liste juristisch geprüft werden.

---

## Abschnitt E — Geschätzte Launch-Readiness

- **Aktueller Stand: ca. 65 % launch-ready** (technische Grundlage robust: Auth, Guards, RA-8042-Trennung, CI, Validation — aber drei Kern-Workflows sind nicht durchgängig nutzbar: Matching, eingehende Anfragen, Datei-Upload).
- **Fehlende P0-Punkte: 10**
- **Geschätzter Aufwand bis Beta-Launch: ca. 12–18 Personentage** für die P0-Liste allein; zusätzlich eine **rechtliche Klärung** (DSGVO-Drittlandtransfer, § 296 SGB III) außerhalb des Code-Aufwands, die parallel laufen sollte und nicht in den Tagen oben enthalten ist.

### Abschlusskontrolle (zum Zeitpunkt dieses Reports)

```
cd apps/api && npm run build   → ✓ erfolgreich
cd apps/web && npm run build   → ✓ erfolgreich (Bundle-Größen-Warnung, kein Fehler)
```
