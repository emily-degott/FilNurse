# FilNurse — Meta-Spec: Backend

## 1. Grundprinzip

Das Backend bildet einen klar definierten Status-Workflow ab (state machine), nicht nur CRUD
auf Profilen. Jeder Statuswechsel ist nachvollziehbar, auslösend für Benachrichtigungen und
auditierbar.

## 2. Domänenmodell (Kernentitäten)

- **User** — Basis-Account (E-Mail, Passwort/Hash, Rolle: `nurse` | `hospital` | `operator`).
- **NurseProfile** — Persönliche Daten, Qualifikation, Berufserfahrung, Sprachlevel,
  Verfügbarkeit, Wunschregion. 1:1 zu User (Rolle `nurse`).
- **HospitalProfile** — Klinikname, Standort, Abteilungen, Ansprechpartner. 1:1 zu User
  (Rolle `hospital`), kann mehrere Mitarbeiter-User haben (n:1 später).
- **Document** — Hochgeladene Datei (Zeugnis, Zertifikat, Sprachnachweis, Pass etc.),
  gehört zu NurseProfile, hat eigenen Review-Status.
- **Application/Case** — Die zentrale Vermittlungs-Akte. Verknüpft NurseProfile mit dem
  Gesamtprozess, trägt den Hauptstatus (siehe Statusmodell unten).
- **Match/Interest** — Verknüpfung zwischen einem Case und einem HospitalProfile, sobald
  ein Krankenhaus Interesse zeigt. Trägt eigenen Sub-Status (Interessiert → Interview →
  Angebot → Entschieden).
- **StatusEvent/AuditLog** — Jeder Statuswechsel (Case oder Match) wird als Event protokolliert
  (wer, wann, von welchem Status zu welchem, optionale Notiz).
- **Notification** — Ausgehende Benachrichtigung an einen User, ausgelöst durch StatusEvent.

## 3. Statusmodell (zentrale State Machine)

### Case-Status (Pflegekraft-Ebene)
```
draft → submitted → in_review → (changes_requested → submitted)
      → approved → visible_to_hospitals
      → matched (mind. 1 aktiver Match in fortgeschrittenem Stadium)
      → placed (final, Krankenhaus hat sich entschieden)
      → withdrawn / rejected (Abbruch-Pfade)
```

### Match-Status (Case × Hospital-Ebene)
```
interested → interview_requested → interview_scheduled → interview_done
           → offer_made → accepted / declined
```

- Ein Case kann mehrere parallele Matches mit unterschiedlichen Kliniken haben.
- Sobald ein Match den Status `accepted` erreicht, wechselt der zugehörige Case auf `placed`
  und alle anderen offenen Matches dieses Case werden automatisch auf `declined` (oder
  `closed_other_match`) gesetzt.

### Document-Status
```
pending_review → accepted / rejected (mit Grund) → resubmitted (Loop zurück zu pending_review)
```

## 4. Wichtige Backend-Regeln (Business Logic)

- Statusübergänge sind nicht frei wählbar — nur definierte Transitions sind erlaubt
  (State-Machine-Validierung, kein direktes Überschreiben des Status-Felds).
- Jeder erlaubte Statuswechsel erzeugt: (1) einen AuditLog-Eintrag, (2) ggf. eine oder
  mehrere Notifications.
- Ein Case wird erst `visible_to_hospitals`, wenn alle Pflichtdokumente den Status
  `accepted` haben.
- Operator-Rolle hat Override-Rechte für alle Statuswechsel (manueller Eingriff), normale
  User (nurse/hospital) können nur die für sie vorgesehenen Übergänge auslösen.
- Datentrennung: Ein `hospital`-User sieht niemals unangereicherte/volle Kontaktdaten einer
  Pflegekraft, bevor der Case nicht mindestens `visible_to_hospitals` ist (Datenschutz-Gate).

## 5. API-Grobstruktur (REST, v1)

```
POST   /auth/register
POST   /auth/login

GET    /nurse/profile
PUT    /nurse/profile
POST   /nurse/documents
GET    /nurse/case/status

GET    /hospital/profile
PUT    /hospital/profile
GET    /hospital/candidates?filter=...
POST   /hospital/matches/{caseId}/interest
PATCH  /hospital/matches/{matchId}/status

GET    /operator/review-queue
PATCH  /operator/documents/{id}/review
PATCH  /operator/cases/{id}/status
GET    /operator/cases/{id}/audit-log

GET    /notifications
PATCH  /notifications/{id}/read
```

## 6. Tech-Stack-Vorschlag (anpassbar)

- **Backend-Framework:** Node.js (NestJS) oder Python (FastAPI/Django) — beide passen gut zu
  klaren State-Machine-Patterns und REST-APIs.
- **Datenbank:** PostgreSQL (relationale Struktur passt zur Case/Match/Document-Modellierung,
  gute Unterstützung für Audit-Logs via Trigger oder Event-Tabellen).
- **Dateispeicher:** S3-kompatibler Object Storage für Dokumente (verschlüsselt at-rest).
- **Auth:** JWT-basiert mit Rollen-Claims, ggf. Refresh-Token-Flow.
- **Background Jobs:** Für Benachrichtigungsversand (E-Mail) und ggf. spätere
  Plausibilitätsprüfungen — Queue (z. B. BullMQ/Celery).

## 7. Nicht-funktionale Anforderungen

- **DSGVO-Konformität:** Datenverarbeitung von Daten philippinischer Staatsbürger durch
  ein in Deutschland/EU agierendes Unternehmen — Rechtsgrundlage, Aufbewahrungsfristen,
  Lösch-Workflows müssen von Anfang an mitgedacht werden.
- **Auditierbarkeit:** Jeder Statuswechsel muss rückverfolgbar sein (wer/wann/warum).
- **Skalierbarkeit:** Datenmodell muss mehrere parallele Matches pro Case und viele Cases
  pro Hospital effizient abbilden (Indexierung auf Status-Felder).
- **Sicherheit:** Dokumente (Pässe, Zeugnisse) sind sensible Daten — Zugriffskontrolle strikt
  rollenbasiert, signierte/zeitlich begrenzte Download-URLs statt öffentlicher Links.

## SaaS-Pivot (Zyklus N)

> Erweiterung des Domänenmodells um **Agency** als primäre Mandanten-Entität (Multi-Tenancy).
> Details zur Tenancy-Strategie, Onboarding und API-Grobstruktur des neuen `agency`-Moduls:
> siehe `07-meta-spec-saas-multitenancy.md`. Dieser Abschnitt beschreibt nur die
> Domänenmodell- und Architektur-Konsequenzen für das bestehende Backend.

### 9.1 Neue Entität: Agency

- **Agency** — der zahlende SaaS-Kunde. Felder: `id`, `name`, `country`, `status`
  (`active` | `suspended` | `trial`), `plan`, `createdAt`. Relationen: `User[]`
  (Mitarbeiter der Agentur, i. d. R. Rolle `AGENCY_ADMIN`), `NurseProfile[]`,
  `HospitalProfile[]`, `Case[]` — alle Daten, die zu dieser Agentur gehören.
- Anlage einer Agency erfolgt ausschließlich durch den Operator (`POST /agency`,
  siehe `07-meta-spec-saas-multitenancy.md` Abschnitt 4) — keine Self-Service-Anlage im MVP,
  da Operator-Prüfung der Agentur (Legitimität, Land, Geschäftsmodell) vorausgesetzt wird.

### 9.2 agencyId auf bestehenden Entitäten

`NurseProfile`, `HospitalProfile`, `Case`, `HospitalRequirement`, `Document` erhalten jeweils
ein **optionales** (nullable) `agencyId`-Feld als Fremdschlüssel auf `Agency`.

- **Nullable für MVP-Rückwärtskompatibilität**: bestehende Test-/Pilot-Daten ohne
  Agentur-Zuordnung bleiben funktionsfähig und sichtbar für den Operator wie bisher — sie
  gehören zu keiner Agentur und sind damit für andere Agenturen ohnehin nicht sichtbar
  (kein `agencyId`-Match möglich).
- Neu angelegte Entitäten unter einem `AGENCY_ADMIN`-User erhalten automatisch dessen
  `agencyId` (vom Service-Layer gesetzt, nicht vom Client übergeben — verhindert, dass ein
  User Daten einer fremden Agentur zuordnet).

### 9.3 Neue Rolle: AGENCY_ADMIN

Erweiterung des `Role`-Enums (`nurse` | `hospital` | `operator` → zusätzlich `agency_admin`).
Berechtigungsmodell:

- Sieht/verwaltet ausschließlich Entitäten mit der eigenen `agencyId` (siehe Agency-Guard,
  Abschnitt 9.4).
- Hat gegenüber `NurseProfile`/`HospitalProfile`/`Case` seiner Agentur dieselben
  Verwaltungsrechte, die bisher implizit dem Operator zufielen (Anlegen, Statuspflege im
  Rahmen der State Machine aus Abschnitt 3) — der Operator selbst bleibt zusätzlich
  Override-Instanz über alle Agenturen hinweg (Abschnitt 4).

### 9.4 Agency-Guard (Datentrennung)

Multi-Tenancy wird als **Row-Level-Filterung per `agencyId`** umgesetzt, nicht als separates
Schema/Datenbank pro Mandant (zu hoher Betriebsaufwand für den MVP-Maßstab):

- Ein NestJS-Guard/Interceptor liest die `agencyId` des anfragenden Users (aus dem
  JWT-Claim, analog zur bestehenden Rollen-Claim-Logik in Abschnitt 6) und filtert
  automatisch alle Listen-/Detail-Queries auf bestehenden Nurse-/Hospital-/Case-Endpunkten
  (Abschnitt 5) nach dieser `agencyId`.
- **Hat der anfragende User keine `agencyId`** (bestehende Test-User, Operator), greift
  **kein** Filter — Verhalten bleibt exakt wie vor dem Pivot. Das ist die explizit
  geforderte Rückwärtskompatibilität für bestehende Endpunkte/Tests.
- Der Guard ist als eigenständiger, optionaler Baustein konzipiert (kein Eingriff in die
  Statuslogik aus Abschnitt 3/4) — er schränkt nur die *Sichtbarkeit* von Datensätzen ein,
  nicht die erlaubten Status-Transitionen.

⚠️ **Offen**: Ob `HOSPITAL_ADMIN`-User künftig direkt einer Agentur zugeordnet werden
(„über eine Agentur vermittelt“, siehe Vision) oder weiterhin agenturlos bleiben und nur
indirekt über den `Case`/`Match` mit einer Agentur in Beziehung stehen, ist für den MVP nicht
abschließend entschieden — Abschnitt 9.2 modelliert `agencyId` daher auch auf
`HospitalProfile`, ohne dass dessen Befüllung im MVP zwingend ist.

## 8. Offene Backend-Fragen

- Soll der Audit-Log als Event-Sourcing-Quelle dienen (Status wird daraus abgeleitet) oder
  als reines Nebenprotokoll zu einem direkten Status-Feld?
- Wie wird die Internationalisierung von Dokumenten (z. B. NCLEX-Äquivalente, philippinische
  Lizenzen) strukturiert validiert — eigenes Referenzdaten-Modell für Qualifikationstypen?
- Mehrere Mitarbeiter pro Klinik (n:1 HospitalProfile zu User) — wird das schon in v1 oder
  erst später benötigt?
