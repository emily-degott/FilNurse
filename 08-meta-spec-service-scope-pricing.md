# 08 — Meta-Spec: Service-Scope & Pricing (Phase 2 Build-Zyklus)

> Recherche-Stand: Juni 2026, Web-Recherche (keine Rechtsberatung/Steuerberatung). Unsichere
> oder einzelfallabhängige Punkte sind explizit als **⚠️ offen** markiert. Dieses Dokument
> **konkretisiert und ersetzt** die Preismodell-Empfehlung aus
> [06-meta-spec-datenschutz-business.md](06-meta-spec-datenschutz-business.md) Abschnitt 4.3
> (Hybrid-Modell mit Placement-Fee) durch ein reines Flatrate-SaaS-Tiermodell ohne
> Erfolgskomponente — Begründung siehe Abschnitt 3.2. Abschnitt 3 (Klinik→Agentur-Vermittlungs-
> pauschale, § 296 SGB III) aus `06` bleibt unverändert gültig und wird hier nicht wiederholt.

## 1. Recherche: Vergütungsmodelle

### 1.1 Was Kliniken an Vermittlungsagenturen zahlen (unverändert zu `06` §3.1, hier zusammengefasst)

Recherchierte Anbieter (PhilCurae, SM Care Solutions, Philmanpower, True Care, Sanapol,
CuraVita) arbeiten überwiegend mit einer **einmaligen Vermittlungspauschale** bei
Vertragsabschluss, keine Erfolgsprovision als % vom Jahresgehalt. Größenordnung:
**6.000–20.000 € einmalig pro vermittelter Pflegekraft**, je nach Servicepaket-Umfang
(reine Vermittlung vs. All-inclusive inkl. Sprachkurs-/Anerkennungsbegleitung). Dieser
Zahlungsfluss bleibt außerhalb der FilNurse-Plattform (Klinik zahlt direkt an Agentur).

### 1.2 Was philippinische Agenturen für vergleichbare SaaS-HR-Tools zahlen

Keine direkten Preisangaben für philippinische Recruiting-Agenturen speziell im
Pflege-Auslandsvermittlungs-Segment gefunden. Allgemeiner Markt für Recruiting-/ATS-Software:

- KMU-Segment: **$100–200 pro Nutzer/Monat**, bzw. **$300–600/Monat** für Multi-User-Pläne
  kleinerer Teams.
- Enterprise: $200–600+ pro Nutzer/Monat bzw. mehrere Tausend USD/Monat bei individueller
  Vertragsgestaltung.
- Zusatzkosten: Implementierung/Onboarding, Integrationskosten ($30–100/Monat extra).

⚠️ **Offen**: Keine belastbare Quelle für tatsächliche Zahlungsbereitschaft kleiner
philippinischer Vermittlungsagenturen (typischerweise 2–10 Mitarbeiter) speziell für ein
vertikales Pflege-Recruiting-CRM gefunden — die obigen Zahlen stammen aus dem allgemeinen
(eher US/EU-geprägten) Recruiting-Software-Markt und sind nur ein groben Anhaltspunkt. Die in
Abschnitt 2.2 vorgegebenen €149–299/Monat liegen am unteren Ende dieser Spanne, was für ein
Nischenprodukt mit kleinen Kunden plausibel, aber nicht empirisch abgesichert ist.

### 1.3 Zahlungsdienste für B2B-SaaS EU↔Philippinen

| Anbieter | Modell | Relevanz für FilNurse |
|---|---|---|
| **Stripe** | Gateway, FilNurse bleibt selbst Merchant of Record | 2,9 % + 0,30 € pro Transaktion; USt./Reverse-Charge-Logik (B2B EU, gültige USt-ID) muss selbst korrekt abgebildet werden; Stripe Tax als Zusatzmodul (~0,5 %) reduziert manuellen Aufwand, ersetzt aber keine eigene Buchhaltung |
| **Paddle** | Merchant of Record (MoR) | ~5 % + 0,50 € pro Transaktion, übernimmt USt/Sales-Tax-Pflicht und Rechnungsausstellung vollständig — Rechnung läuft auf "Paddle", nicht auf "FilNurse"; deckt laut Recherche die meisten Jurisdiktionen ab, inkl. EU-USt. in allen Mitgliedstaaten |
| **Lemon Squeezy** | Merchant of Record (MoR) | ähnliches Gebührenmodell wie Paddle; laut Recherche schwächer bei B2B-Funktionen (keine Purchase Orders, keine Net-Payment-Terms) — passt eher zu reinem Self-Serve-Checkout als zu Agenturen, die ggf. Rechnung mit Zahlungsziel erwarten |

**Einschätzung für FilNurse**: Da Kunden (Agenturen) auf den Philippinen sitzen und in € abrechnen
(EUR-Tier-Preise), ist die USt./Reverse-Charge-Frage für **B2B außerhalb der EU** ohnehin anders
gelagert als reines EU-B2B (keine EU-USt-ID der Agentur, ggf. keine deutsche USt-Pflicht je nach
Ort der Geschäftsführung von FilNurse — Drittlandsgeschäft). Ein MoR (Paddle) nimmt diese Prüfung
ab, kostet aber mehr und stellt Rechnungen nicht im eigenen Namen. Pragmatische
MVP-Empfehlung: **Stripe direkt**, da FilNurse (nach `07-meta-spec-saas-multitenancy.md`)
ohnehin als deutsches Unternehmen mit Agentur-Kunden in einem Drittland abrechnet — geringere
Gebühren, eigener Rechnungsname; Wechsel zu einem MoR ist ein späterer, nicht-blockierender
Schritt, falls die manuelle steuerliche Prüfung pro Land zu aufwändig wird.

⚠️ **Offen**: Konkrete USt.-Behandlung von Software-as-a-Service-Leistungen an einen
philippinischen Leistungsempfänger (B2B, Drittland) ist eine steuerrechtliche Einzelfallfrage
(Ort der sonstigen Leistung nach § 3a UStG, ggf. keine deutsche USt. fällig) — vor
Produktivbetrieb mit Zahlungsfluss durch einen Steuerberater zu prüfen, nicht hier entschieden.

### 1.4 Deutsche Standard-Vertragsmuster Agentur↔Klinik

Keine spezifischen, frei verfügbaren Vertragsmuster für **Agentur↔Klinik-Kooperationsverträge**
im Pflege-Auslandsrecruiting-Kontext gefunden (die recherchierten Anbieter veröffentlichen ihre
Vertragsmuster nicht öffentlich). Allgemeine Dienstleistungsvertrags-/Maklervertragsmuster
existieren am Markt, sind aber nicht auf die spezifische Vermittlungspauschale-Logik
(Abschnitt 1.1) und die Anerkennungsverfahren-Abhängigkeit zugeschnitten.

⚠️ **Offen**: Der in Phase 3 geplante Vertragsgenerator (Service-Scope-Tabelle, Abschnitt 2.1)
benötigt vor PDF-Template-Erstellung eine anwaltlich geprüfte Vorlage — kein frei verfügbares
Standardmuster wurde in der Recherche identifiziert. Für Phase 3 dieses Zyklus wird daher **kein**
Vertragsgenerator gebaut (siehe Service-Scope-Tabelle: bleibt 🆕 Phase 3 im ursprünglichen,
späteren Sinn — nicht Teil dieses Builds).

## 2. Recherche: Zeitliche Richtwerte

| Schritt | Dauer (Richtwert) | Quelle/Anmerkung |
|---|---|---|
| DMW-Dokumentenprüfung (Agentur-seitig, vor Antragstellung) | wenige Tage bis 2 Wochen | keine offizielle SLA gefunden; Richtwert aus allgemeiner Recruiting-Praxis |
| Deutsches Anerkennungsverfahren (Länderbehörde) | **2–4 Monate**, oft "in der Regel nach 3–4 Monaten abgeschlossen" | variiert je Bundesland; ab 2025 bundesweite Vereinheitlichung auf den Referenzberuf "Pflegefachfrau/-mann" angekündigt, Verfahren bleiben aber landesrechtlich organisiert |
| Sprachkurs A2/B1 → B2 | **2–6 Monate** (intensiv ca. 2 Monate, Teilzeit/begleitend bis 11 Monate), danach oft zusätzlich 4–6 Monate Anerkennungs-Begleitkurs | starke Streuung je Ausgangsniveau und Kursformat (intensiv vs. berufsbegleitend) |
| Anerkennungsvisum — Terminwartezeit Botschaft Manila | bis zu **1 Monat** | Auswärtiges Amt, Stand der Recherche |
| Anerkennungsvisum — Bearbeitung nach Antragstellung | bis zu **3 Monate** (beschleunigtes Fachkräfteverfahren) | Auswärtiges Amt; Verzögerung bei unvollständigen Unterlagen |
| **Gesamtdauer Erstkontakt → Arbeitsantritt** | grobe Summe der obigen Schritte (teilweise parallelisierbar, z. B. Sprachkurs parallel zum Anerkennungsverfahren): **realistisch 8–14 Monate** | eigene Schätzung aus den Einzelwerten, keine direkte Quelle für die Gesamtdauer gefunden |

⚠️ **Offen**: Keine Quelle nennt eine belastbare End-to-End-Gesamtdauer (Erstkontakt bis
Arbeitsantritt) als einzelne Kennzahl — die 8–14-Monats-Schätzung ist eine eigene Addition der
Einzelschritte unter der Annahme, dass Sprachkurs und Anerkennungsverfahren teilweise parallel
laufen. Diese Schätzung speist die `CaseTimeline`-Zeitangaben in Abschnitt 4.3, ist aber als
Richtwert und nicht als Zusage zu kommunizieren (UI-Formulierung: "ca." / "Richtwert").

## 3. Service-Scope

### 3.1 Feature-Tabelle

| Feature | Status | Notizen |
|---|---|---|
| CRM Kandidatenverwaltung | ✅ bereits gebaut | `NurseProfile` im Agentur-Mandanten, siehe `03`/`07` |
| Dokumenten-Checkliste pro Case | 🆕 dieser Zyklus | Abschnitt 4.2 — 3 Stadien, Badge je Kandidat |
| Fortschritts-Timeline pro Case | 🆕 dieser Zyklus | Abschnitt 4.3 — `CaseTimeline`-Komponente, 6 Phasen |
| Klinik-Anfragen an Agenturen | ✅ bereits gebaut | Hospital-Inquiries-Modul |
| Rechnungsstellung CRM | ✅ bereits gebaut, **nur Ablage** | kein echter Zahlungsfluss, siehe `06` §3.3 |
| Echter Zahlungsfluss / Stripe | 🆕 Phase 3 (später) | nicht Teil dieses Builds — siehe Abschnitt 1.3 |
| Vertragsgenerator (PDF-Templates) | 🆕 Phase 3 (später) | nicht Teil dieses Builds — siehe Abschnitt 1.4 (kein geprüftes Vertragsmuster vorhanden) |
| Interne Nachrichten Agentur↔FilNurse | 🆕 Phase 2 (später) | **explizit kein** direkter Agentur↔Klinik-Chat — RA 8042 (`CLAUDE.md`, Vermittlung bleibt bei der Agentur); nicht Teil dieses Builds |
| Mehrsprachige UI DE/EN | 🆕 **dieser Zyklus** | Abschnitt 4.1 |
| Automatische Erinnerungen | 🆕 Phase 3 (später) | nicht Teil dieses Builds |

**Dieser Build-Zyklus liefert**: mehrsprachige UI (4.1), Dokument-Checklisten (4.2),
Case-Timeline (4.3), öffentliche Service-Seite (4.4), öffentliche Pricing-Seite (4.5).
Zahlungsfluss, Vertragsgenerator, interner Chat und automatische Erinnerungen bleiben
explizit spätere Phasen (s. o.) — nicht aus Zeitmangel weggelassen, sondern weil die
zugrundeliegenden Voraussetzungen (geprüftes Vertragsmuster, Zahlungsanbieter-Entscheidung,
RA-8042-konforme Kommunikationsarchitektur) hier erst dokumentiert, aber noch nicht final
geklärt sind.

## 4. Build-Spezifikation (Phase 3 dieses Zyklus)

### 4.1 Mehrsprachige UI DE/EN

- `apps/web/src/lib/i18n.ts`: React-Context, `type Locale = 'de' | 'en'`, `useLocale()` liefert
  `{ locale, setLocale }`. `setLocale` schreibt nach `localStorage` (`Key: filnurse.locale`).
- `apps/web/src/locales/de.ts`, `apps/web/src/locales/en.ts`: flache String-Dictionaries,
  ein Key pro UI-Text. Extraktion **schrittweise nach Sichtbarkeits-Priorität**, nicht
  rückwirkend für jede Zeile der App in einem Schritt (Begründung: die App hat gewachsene,
  rollenspezifische Screens; ein erzwungener Komplett-Sweep in einem PR wäre fehleranfällig).
  Priorität für diesen Zyklus: Header/Navigation, neue Seiten (`/agency/checklist`,
  `/hospital/checklist`, `/service`, `/pricing`), Agency-Dashboard, Case-Detail/Timeline.
  Operator-UI bleibt unübersetzt DE (wie spezifiziert).
- Default-Locale: aus `user.role` abgeleitet (`HOSPITAL_ADMIN` → `de`, `AGENCY_ADMIN` → `en`,
  `OPERATOR` → `de`), beim ersten Laden nach Login gesetzt, danach localStorage-Wert
  vorrangig (Nutzer-Override bleibt erhalten).
- Sprach-Switcher im Header (DE|EN-Toggle), sichtbar für `AGENCY_ADMIN` und `HOSPITAL_ADMIN`,
  nicht für `OPERATOR` (dessen UI ohnehin nicht übersetzt ist).

⚠️ **Offen**: "Alle bestehenden deutschen Hardcoded-Strings extrahieren" wird in diesem Zyklus
**nicht 1:1 wörtlich erfüllt** — vollständige Extraktion über alle bestehenden Screens
(Operator-Dashboard mit > 6 Tabs, alle Formulare etc.) ist ein eigenständiger, separat zu
planender Aufwand. Dieser Zyklus deckt die oben genannten Prioritätsbereiche ab; der Rest folgt
als Anschluss-Ticket.

### 4.2 Dokument-Checklisten

- `apps/web/src/pages/agency/AgencyChecklistPage.tsx` (Route `/agency/checklist`), verlinkter
  Block im Agency-Dashboard.
- Drei Stadien (Inhalte exakt wie vom Nutzer vorgegeben, siehe Auftrag) — Stadium 1
  (Bewerbungsunterlagen), Stadium 2 (Anerkennungsverfahren), Stadium 3 (Nach Zusage Klinik).
- Pro Kandidat: aktives Stadium + Badge mit fehlenden Dokumenten dieses Stadiums, abgeleitet aus
  vorhandenen `Document`-Datensätzen des `NurseProfile` (Soll/Ist-Abgleich gegen die
  stadienspezifische Dokumentenliste).
- `apps/web/src/pages/hospital/HospitalChecklistPage.tsx` (Route `/hospital/checklist`):
  statische Inhaltsseite (Was die Klinik bereitstellt, was FilNurse prüft, zeitlicher Überblick
  basierend auf Abschnitt 2 dieser Spec).

### 4.3 Case-Timeline

- `apps/web/src/components/case/CaseTimeline.tsx`, eingebunden in `/agency/cases/:id` und als
  Dashboard-Widget.
- 6 Phasen mit Zeitschätzungen aus Abschnitt 2: Unterlagen vollständig → FilNurse-Prüfung
  (5–10 Tage) → Klinik-Match → Anerkennungsverfahren (3–6 Monate, konservativ auf Basis der
  recherchierten 2–4 Monate + Pufferzeit für Sprachkurs-Überlappung) → Visum (4–8 Wochen, auf
  Basis 1 Monat Termin + bis 3 Monate Bearbeitung) → Arbeitsantritt.
- Status pro Phase (ausstehend/aktiv/abgeschlossen) aus `Case.status`/`StatusEvent` abgeleitet.
  Klick auf Phase öffnet Tooltip/Popover mit "Was passiert hier?" + "Wer ist zuständig?".

### 4.4 Service-Übersichtsseite

- `apps/web/src/pages/ServicePage.tsx` (Route `/service`, öffentlich, im Footer verlinkt).
  Dreispaltig: Für Agenturen / Für Kliniken / FilNurse prüft — Inhalte exakt wie vom Nutzer
  vorgegeben.

### 4.5 Pricing-Seite

- `apps/web/src/pages/PricingPage.tsx` (Route `/pricing`, öffentlich, im Header für ausgeloggte
  Besucher verlinkt). Drei Karten Starter/Core/Scale mit der vom Nutzer vorgegebenen
  Feature-Matrix (siehe Auftrag) — Preise und Tier-Grenzen wie vorgegeben (€149/€299, 3/25/
  unbegrenzt aktive Kandidaten). CTA "Jetzt registrieren" → `/register?role=AGENCY_ADMIN&plan=core`
  (Query-Parameter werden vom bestehenden Registrierungs-Formular ausgelesen, sofern unterstützt —
  falls nicht, wird das Formular um Plan-Vorbelegung ergänzt).

⚠️ **Offen**: Self-Registrierung mit Rolle `AGENCY_ADMIN` legt aktuell einen `User`-Datensatz ohne
verknüpfte `Agency` an (`agencyId: null`) — das Anlegen der `Agency`-Entität samt 30-Tage-Trial
erfolgt bisher nur im Operator-geführten Onboarding (`account.service`), nicht im
Self-Signup-Pfad. Die Pricing-Seite verlinkt dennoch auf `/register`, da dies explizit vorgegeben
ist; ein frisch registrierter Agentur-Account landet nach Login auf einem
"Kein Agentur-Konto zugeordnet"-Zustand, bis ein Operator die Verknüpfung manuell nachzieht. Ein
automatischer Self-Serve-Trial-Flow (User-Registrierung → automatische Agency-Anlage) ist nicht
Teil dieses Builds — eigenständiges Folge-Thema für `07-meta-spec-saas-multitenancy.md`.

### 4.6 Preismodell — final (ersetzt `06` §4.3)

```
STARTER   — kostenlos, 30 Tage Trial (automatisch für neue Agenturen)
             Bis 3 aktive Kandidaten, keine Rechnungsfunktion, kein Vertragsgenerator
CORE      — 149 €/Monat pro Agentur
             Bis 25 aktive Kandidaten, Rechnungs-CRM, Standard-Timeline
SCALE     — 299 €/Monat pro Agentur
             Unbegrenzte Kandidaten, Vertragsgenerator, Priority-Support
Kliniken  — kostenlos (kein Abo)
             Agenturen sind der zahlende Mandant (SaaS-Modell)
             Kliniken zahlen Vermittlungsprovision direkt an Agentur (außerhalb der Plattform)
```

- **Abrechnung**: monatliches Abo, automatische Verlängerung, Kündigung mit 30 Tagen Vorlauf.
- **Keine Erfolgsprovision** — vereinfacht Legalität unter § 296 SGB III (FilNurse↔Agentur ist
  reines Software-Vertragsverhältnis, siehe `06` §4.1; eine Erfolgskomponente würde diese klare
  Trennung wieder aufweichen).
- Optional ab Phase 4: Transaction Fee (1–2 %), falls ein Zahlungsfluss über die Plattform
  eingeführt wird (Abschnitt 1.3) — nicht Teil dieses Builds.
- Dies **ersetzt** die in `06-meta-spec-datenschutz-business.md` §4.3 empfohlene Hybrid-Lösung
  (Grundgebühr + Placement-Fee) durch eine reine Flatrate-Tier-Lösung ohne Erfolgskomponente —
  Entscheidung des Nutzers für diesen Zyklus, nicht durch neue Recherche widerlegt (die
  Hybrid-Begründung in `06` bleibt als Alternativ-Abwägung dokumentiert, ist aber nicht mehr die
  aktive Empfehlung).

⚠️ **Offen**: Konkrete Tier-Grenzen (3/25/unbegrenzt) und Eurobeträge (149/299) sind weiterhin
eine kommerzielle Festlegung ohne empirische Validierung (siehe Abschnitt 1.2) — für diesen
Build-Zyklus als gegeben übernommen, nicht durch diese Spec neu hergeleitet.
