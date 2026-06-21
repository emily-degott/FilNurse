# FilNurse — Meta-Spec: Roadmap & Zielsetzung

## 1. Vision

FilNurse ist eine Web-App, die den gesamten Vermittlungsprozess zwischen philippinischen
Pflegekräften und deutschen Krankenhäusern digitalisiert und übernimmt. Ab dem Moment, in dem
eine Pflegekraft ihre Bewerbungsunterlagen einreicht, bis zur finalen Entscheidung eines
Krankenhauses, läuft der gesamte Prozess über die Plattform — inklusive Kommunikation,
Statusverfolgung, Dokumentenaustausch und Matching.

## 2. Zielgruppen

- **Pflegekräfte (Philippinen):** Bewerber, die eine Stelle in einem deutschen Krankenhaus suchen.
- **Krankenhäuser (Deutschland):** Kliniken/Personalabteilungen, die Pflegekräfte rekrutieren.
- **Interner Vermittlungs-Operator (wir):** Betreibt die Plattform, moderiert/prüft Profile,
  begleitet den Prozess, ggf. mit manuellen Eingriffen (z. B. Vorqualifizierung, Sprachtest-
  Validierung, Visa-Support-Koordination).

## 3. Kernproblem, das gelöst wird

- Heute: Vermittlung ist fragmentiert (E-Mail, PDF, Excel-Listen, Telefon), intransparent für
  beide Seiten, fehleranfällig, langsam.
- FilNurse: Ein zentraler digitaler Workflow von "Formular eingereicht" bis "Krankenhaus
  entscheidet sich" — mit klar definierten Status, Benachrichtigungen und Verantwortlichkeiten.

## 4. Zielsetzung (messbar)

| Ziel | Kennzahl |
|---|---|
| Durchlaufzeit Bewerbung → Vertragsangebot verkürzen | Tage von Formular-Einreichung bis Match |
| Transparenz für beide Seiten erhöhen | % der Fälle mit aktuellem Statusupdate ohne Rückfrage |
| Abbruchquote senken | % abgebrochener Vermittlungen vor Abschluss |
| Skalierbarkeit | Anzahl gleichzeitig betreuter Kandidatenprofile pro Operator |

## 5. Out of Scope (v1)

- Keine automatisierte Visa-Antragstellung (nur Status-Tracking/Checklisten).
- Keine Zahlungsabwicklung/Gehaltsabrechnung innerhalb der App.
- Keine Lohnverhandlung-Logik (nur Angebotsdarstellung).
- Keine mehrsprachige Vollübersetzung in v1 (Fokus: Deutsch/Englisch, ggf. Tagalog später).

## 6. Grober Workflow (High-Level)

1. Pflegekraft registriert sich, reicht Formular + Dokumente ein (Qualifikation, Sprachlevel,
   Erfahrung, Verfügbarkeit, Wunschregion).
2. Internes Team / automatisierte Vorprüfung validiert Vollständigkeit & Plausibilität.
3. Profil wird für Krankenhäuser sichtbar (anonymisiert oder vollständig, je nach Reifegrad/Status).
4. Krankenhäuser durchsuchen/filtern Profile, markieren Interesse oder fordern Interview an.
5. Matching-Status wird für beide Seiten transparent verfolgt (Pipeline-Ansicht).
6. Krankenhaus entscheidet sich final → Status "Vermittelt", Übergabe an Onboarding/Nachprozess.
7. Beide Parteien erhalten Benachrichtigungen bei jedem relevanten Statuswechsel.

## 7. Roadmap (Phasen)

### Phase 0 — Fundament (Wochen 1–3)
- Tech-Setup, Auth, Rollenmodell (Pflegekraft / Krankenhaus / Admin/Operator)
- Datenmodell für Profile, Formulare, Dokumente
- Basis-Hosting/Infra, CI/CD

### Phase 1 — MVP Bewerbungs-Workflow (Wochen 4–8)
- Formular-Einreichung für Pflegekräfte (mehrstufig, Speicherung als Draft)
- Dokumenten-Upload (Zeugnisse, Zertifikate, Sprachnachweise)
- Admin-Review-Interface zur Freigabe/Ablehnung/Rückfrage
- Status-Pipeline (Eingereicht → In Prüfung → Freigegeben → Sichtbar)

### Phase 2 — Krankenhaus-Seite & Matching (Wochen 9–14)
- Krankenhaus-Onboarding & Profilverwaltung (Klinik-Profil, offene Stellen)
- Suche/Filter über freigegebene Pflegekräfte-Profile
- Interesse bekunden / Shortlist / Interviewanfrage
- Statuspipeline auf Klinikseite synchron zur Pflegekraft-Seite

### Phase 3 — Kommunikation & Transparenz (Wochen 15–18)
- In-App-Nachrichten oder strukturierte Interview-Terminvereinbarung
- Benachrichtigungen (E-Mail/In-App) bei Statuswechseln
- Audit-Trail / Verlauf je Fall für Operator

### Phase 4 — Skalierung & Optimierung (ab Woche 19)
- Reporting/Dashboard für Operator (Pipeline-Überblick, Bottleneck-Analyse)
- Mehrsprachigkeit ausbauen
- Automatisierte Plausibilitätsprüfungen (z. B. Sprachzertifikat-Format)
- Performance/Skalierung für höheres Volumen

## SaaS-Pivot (Zyklus N)

> Strategischer Kurswechsel: FilNurse wird nicht primär als direkter Marktplatz zwischen
> Pflegekraft und Krankenhaus betrieben, sondern als **B2B-SaaS-Plattform für philippinische
> Vermittlungsagenturen**. Die Agentur ist der zahlende Kunde — sie bringt ihre bestehenden
> Kandidaten und Klinik-Kontakte mit und nutzt FilNurse, um ihre Vermittlungstätigkeit zu
> digitalisieren und zu skalieren. Die ursprüngliche Zielgruppen- und Workflow-Beschreibung
> oben (Abschnitte 2–6) bleibt als *operatives* Modell innerhalb einer Agentur gültig — sie
> beschreibt jetzt den Workflow, den eine Agentur über FilNurse abbildet, nicht mehr FilNurse
> selbst als Vermittler.

### Neue Zielgruppen

- **Vermittlungsagentur (Philippinen) — primärer, zahlender Kunde.** Betreibt das eigentliche
  Vermittlungsgeschäft (Akquise von Pflegekräften, Beziehungen zu deutschen Kliniken,
  Vertragsabschlüsse) und nutzt FilNurse als digitales Werkzeug dafür. Mehrere Agenturen
  nutzen dieselbe Plattform parallel, vollständig datengetrennt (siehe
  `07-meta-spec-saas-multitenancy.md`).
- **Pflegekräfte / Krankenhäuser** — weiterhin Endnutzer der Plattform, aber jetzt klar einer
  Agentur zugeordnet, nicht direkt FilNurse-Kunden.
- **FilNurse-Operator** — jetzt Plattform-Betreiber im klassischen SaaS-Sinn: Agentur-Onboarding,
  Billing-Aufsicht, Plattform-Health — kein operativer Eingriff mehr in einzelne
  Vermittlungsfälle (das ist Agentur-Sache), außer bei Eskalation/Missbrauch.

### Geschäftsmodell-Änderung

FilNurse verkauft **Plattform-Zugang an Agenturen** (SaaS-Gebühr), nicht mehr direkt eine
Vermittlungs-Dienstleistung an Kliniken. Die in Abschnitt 4 ursprünglich genannten Kennzahlen
(Durchlaufzeit, Transparenz, Abbruchquote) bleiben als Produktnutzen-Versprechen *gegenüber der
Agentur* gültig — sie sind jetzt das Verkaufsargument für den SaaS-Vertrag, nicht mehr eigene
Geschäftskennzahlen von FilNurse. Details zum Preismodell: siehe
`06-meta-spec-datenschutz-business.md` Abschnitt 3 (aktualisiert) und
`07-meta-spec-saas-multitenancy.md` Abschnitt 2.

### Roadmap-Erweiterung — Phase 5 (SaaS-Fundament)

Schließt an Phase 4 (Skalierung, siehe Abschnitt 7 oben) an, läuft aber teilweise parallel zur
Multi-Tenancy-Migration im Backend:

- **Agentur-Onboarding**: Self-Service-Antrag oder manuelle Operator-Anlage (siehe
  `07-meta-spec-saas-multitenancy.md` Abschnitt 1), Trial-Phase, Freigabe.
- **Billing**: Preisstufen-Auswahl, Zahlungsabwicklung (Anbieter offen ⚠️), Rechnungsstellung
  an die Agentur (nicht an Klinik/Pflegekraft — das bleibt deren eigenes Geschäft).
- **Multi-Tenancy**: Datentrennung zwischen Agenturen produktionsreif (siehe
  `03-meta-spec-backend.md` Abschnitt 9).
- **Agentur-Portal**: eigenständiges Dashboard für `AGENCY_ADMIN` (siehe
  `07-meta-spec-saas-multitenancy.md` Abschnitt 3).

⚠️ **Offen**: Migration bestehender Test-/Pilot-Accounts (ohne Agentur-Zuordnung) in das neue
Modell — pragmatisch für den MVP: `agencyId` ist nullable, bestehende Accounts funktionieren
ohne Agentur weiter (Rückwärtskompatibilität), echte Mandantentrennung gilt nur für Accounts mit
gesetzter `agencyId`.

## 8. Risiken / offene Fragen

- Rechtliche Anforderungen an Datenverarbeitung (DSGVO, Drittstaatenübermittlung Philippinen).
- Verifizierung von Qualifikationsnachweisen — manuell vs. automatisiert.
- Wie viel Prozessschritte bleiben manuell (Operator) vs. werden automatisiert?
- Anerkennungsverfahren ausländischer Pflegeabschlüsse in Deutschland — wie weit bildet die
  App diesen Prozess ab vs. verweist nur darauf?
