# 07 — Meta-Spec: SaaS & Multi-Tenancy

> Neue Spec im Zuge des SaaS-Pivots (siehe `01-meta-spec-roadmap-zielsetzung.md` Abschnitt
> „SaaS-Pivot (Zyklus N)"). Beschreibt das Tenant-Modell (Agentur als Mandant), das
> Billing-Modell, den Funktionsumfang des Agentur-Portals und die Sichtbarkeitsgrenzen
> zwischen Agentur, Operator und Nurse. Architektur-/Schema-Details: siehe
> `03-meta-spec-backend.md` Abschnitt „SaaS-Pivot (Zyklus N)". Geschäftsmodell-Details
> (Preismodell, § 296 SGB III-Einordnung): siehe `06-meta-spec-datenschutz-business.md`
> Abschnitt „SaaS-Pivot (Zyklus N)".

## 1. Tenant-Modell

### 1.1 Was ist ein Tenant

Ein Tenant ist eine **Agency** — eine philippinische Vermittlungsagentur, die FilNurse als
Werkzeug für ihre eigene Vermittlungstätigkeit nutzt. Eine Agency besitzt:

- Eigene `NurseProfile`-Datensätze (Kandidaten, die die Agentur vertritt).
- Eigene `HospitalProfile`-Beziehungen (Kliniken, mit denen die Agentur zusammenarbeitet).
- Eigene `Case`-Datensätze (laufende Vermittlungsfälle) und die zugehörigen `Document`-/
  `HospitalRequirement`-Datensätze.
- Eigene Team-Mitglieder (`User`-Accounts mit Rolle `AGENCY_ADMIN`, mehrere pro Agentur
  möglich — anders als die bisherige 1:1-Beschränkung bei `HospitalProfile`, siehe
  `03-meta-spec-backend.md` Abschnitt 8).

Daten einer Agentur sind für andere Agenturen grundsätzlich **nicht sichtbar** — Durchsetzung
über den Agency-Guard (`03-meta-spec-backend.md` Abschnitt 9.4).

### 1.2 Onboarding-Prozess

1. **Antrag**: Eine Agentur meldet Interesse an (Kontaktformular oder direkter
   Operator-Kontakt — kein offenes Self-Signup im MVP, siehe Abschnitt 1.3 zur Begründung).
2. **Prüfung durch Operator**: Plausibilitätscheck der Agentur (Existenz, Geschäftstätigkeit,
   Land). Kein formal definierter Kriterienkatalog im MVP — liegt im Ermessen des Operators,
   analog zur bestehenden Dokumenten-Review-Praxis (`03-meta-spec-backend.md` Abschnitt 4).
3. **Anlage**: Operator legt die Agency an (`POST /agency`, Abschnitt 4) inkl. erstem
   `AGENCY_ADMIN`-Account für die Agentur. Status initial `trial`.
4. **Trial-Phase**: 30 Tage volle Funktionalität (siehe `06-meta-spec-datenschutz-business.md`
   Abschnitt 4.3) — Status `trial`.
5. **Aktivierung/Ablehnung**: Nach Trial-Ende entscheidet die Agentur (Plan-Auswahl + Billing)
   oder der Zugang läuft aus. Operator kann jederzeit über `PATCH /operator/agencies/:id/status`
   (Abschnitt 4) auf `active` oder `suspended` setzen.

### 1.3 Wer genehmigt eine Agentur

Ausschließlich der **Operator** — kein Self-Service-Signup für Agenturen im MVP. Begründung:
FilNurse bringt das deutsche Krankenhaus-Netzwerk mit (siehe Vision in
`01-meta-spec-roadmap-zielsetzung.md`) und muss daher sicherstellen, dass eine neu angelegte
Agentur tatsächlich eine legitime, seriöse Vermittlungstätigkeit betreibt, bevor sie Zugriff auf
dieses Netzwerk bzw. auf sensible Pflegekraft-/Klinik-Daten erhält — eine offene
Self-Signup-Option würde dieses Gatekeeping aushebeln.

⚠️ **Offen**: Konkrete Prüfkriterien für die Operator-Freigabe (Gewerbeanmeldung, Referenzen,
Mindestgröße) sind nicht Teil dieser Spec — operative Entscheidung, kein Architektur-Thema.

## 2. Billing-Modell

Siehe `06-meta-spec-datenschutz-business.md` Abschnitt 4 für die vollständige Herleitung und
rechtliche Einordnung. Zusammenfassung der für das Produkt relevanten Eckpunkte:

| Aspekt | MVP-Festlegung |
|---|---|
| Preisstruktur | Tiered-Plan (nach Anzahl aktiver Nurse-Profile) + kleine fixe Placement-Fee pro erfolgreich vermitteltem Case |
| Free Trial | 30 Tage, voller Funktionsumfang, keine Zahlungsdaten nötig |
| Vertragslaufzeit | Monatlich kündbar, kein Jahresvertrag im MVP |
| Zahlungsabwicklung | ⚠️ Offen — Anbieter (z. B. Stripe Billing) nicht final entschieden, kein Teil dieses Builds |
| Datenlöschung bei Kündigung | Folgt den bestehenden Aufbewahrungsfristen aus `06-meta-spec-datenschutz-business.md` Abschnitt 1.1 — SaaS-Kündigung beendet den Plattformzugang, nicht automatisch die gesetzlichen Lösch-/Aufbewahrungspflichten für darunterliegende Nurse-/Case-Daten |
| Downgrade bei Tier-Überschreitung | ⚠️ Offen — ob harte Sperre neuer Profile oder Soft-Warning mit Nachfakturierung, nicht entschieden |

Nicht Teil dieses Builds: tatsächliche Abrechnungs-/Zahlungs-Implementierung (Invoice-Erzeugung,
Payment-Provider-Integration) — diese Tabelle dient als Grundlage für eine spätere
Billing-Implementierungs-Spec, analog zur bestehenden Trennung zwischen Geschäftsmodell-
Empfehlung und Umsetzung in `06-meta-spec-datenschutz-business.md` Abschnitt 3.3.

## 3. Agentur-Portal — benötigte Screens

Für `AGENCY_ADMIN` (Frontend-Umsetzung: `/agency/dashboard`, siehe Phase-3-Implementierung):

1. **Übersicht/Dashboard**: Kennzahlen auf einen Blick — Anzahl aktiver Nurses, Anzahl
   laufender Cases, Anzahl verbundener Kliniken. Spiegelt auf Agentur-Ebene die Kennzahlen,
   die `01-meta-spec-roadmap-zielsetzung.md` Abschnitt 4 ursprünglich für FilNurse selbst
   vorsah.
2. **Pflegekräfte-Liste**: alle `NurseProfile`-Datensätze der eigenen Agentur, mit
   Status-Anzeige (analog zur bestehenden Case-Status-Pipeline,
   `03-meta-spec-backend.md` Abschnitt 3).
3. **Kliniken-Liste**: alle `HospitalProfile`-Beziehungen der eigenen Agentur.
4. **Cases-Liste**: alle laufenden Vermittlungsfälle der eigenen Agentur, inkl. Status und
   verknüpften Matches.
5. **Team-Verwaltung**: eigene Agentur-Mitarbeiter (`AGENCY_ADMIN`-Accounts) einsehen und neue
   einladen (E-Mail-Einladung, analog zum bestehenden Double-Opt-In-Verifizierungs-Flow aus
   `06-meta-spec-datenschutz-business.md` Abschnitt 2.4 — kein neuer Einladungsmechanismus
   nötig, gleiche Bausteine wiederverwendbar).
6. **Einstellungen**: Agentur-Stammdaten (Name, Land), eigener Plan/Billing-Status
   (Lesezugriff im MVP — Änderung nur über Operator/Support, kein Self-Service-Plan-Wechsel
   im MVP).

Für den **MVP-Build (Phase 3)** wird zunächst nur eine Stub-Version umgesetzt: Übersicht plus
die drei Tabs Pflegekräfte/Kliniken/Cases (siehe Implementierungs-Vorgabe). Team-Verwaltung und
Einstellungen-Tab mit Plan-Anzeige sind als nächste Ausbaustufe vorgesehen, nicht Teil dieses
Builds.

## 4. API-Grobstruktur (Agency-Modul)

```
POST   /agency                          (Operator only) — Agentur anlegen
GET    /agency/:id                      (AGENCY_ADMIN, eigene Agentur) — Agentur-Details
GET    /operator/agencies               (Operator only) — alle Agenturen
PATCH  /operator/agencies/:id/status    (Operator only) — aktivieren/suspendieren
```

Bestehende Endpunkte (`nurse`, `hospital`, `operator`-Module aus
`03-meta-spec-backend.md` Abschnitt 5) bleiben unverändert in ihrer Struktur — sie werden
lediglich durch den Agency-Guard (Abschnitt 9.4 der Backend-Spec) um eine implizite
Sichtbarkeits-Filterung ergänzt, nicht um neue Endpunkte.

## 5. Abgrenzung: Sichtbarkeit nach Rolle

| Datenkategorie | Agentur (`AGENCY_ADMIN`) | Operator | Nurse selbst |
|---|---|---|---|
| Eigene Nurse-Profile | Voller Zugriff (alle Profile der eigenen Agentur) | Voller Zugriff (alle Agenturen, Override-Recht) | Nur eigenes Profil |
| Fremde Agentur-Nurse-Profile | Kein Zugriff | Voller Zugriff | Kein Zugriff |
| Eigene Cases/Matches | Voller Zugriff (eigene Agentur) | Voller Zugriff (alle Agenturen) | Nur eigene Cases, Status-Ansicht (kein Bearbeitungsrecht, unverändert zu bisheriger Rollenlogik) |
| Billing/Plan der eigenen Agentur | Lesezugriff (Abschnitt 3, Einstellungen) | Voller Zugriff (alle Agenturen, inkl. Statusänderung) | Kein Zugriff |
| Andere Agenturen (Existenz, Stammdaten) | Kein Zugriff | Voller Zugriff (`GET /operator/agencies`) | Kein Zugriff |
| Plattform-weite Health/Nutzungsstatistik | Kein Zugriff | Voller Zugriff | Kein Zugriff |

Grundprinzip: Die Agentur sieht **ausschließlich ihre eigene Mandantenwelt**, exakt wie eine
Nurse bisher schon nur ihr eigenes Profil sieht (`03-meta-spec-backend.md` Abschnitt 4,
Datentrennung). Der Operator bleibt die einzige Rolle mit plattformweitem Überblick — das
entspricht seiner neuen Rolle als SaaS-Plattform-Betreiber (siehe
`01-meta-spec-roadmap-zielsetzung.md`, Abschnitt „Neue Zielgruppen").

## 6. RA 8042 Compliance

*Stand: 2026-06-21 — bindende rechtliche Grundannahme für die Plattform-Architektur, kein
optionales Designprinzip.*

FilNurse tritt **nicht als Arbeitsvermittler oder Recruiter** auf. Die Plattform ist
ausschließlich ein **B2B-SaaS-CRM-Werkzeug** für DMW-lizenzierte philippinische
Vermittlungsagenturen (Department of Migrant Workers), die nach dem *Migrant Workers and
Overseas Filipinos Act* (Republic Act No. 8042), insbesondere Section 6, für die Anbahnung und
Durchführung der Auslandsvermittlung philippinischer Pflegekräfte verantwortlich bleiben. Diese
rechtliche Grundannahme ist bindend für die gesamte technische Umsetzung und überschreibt jede
abweichende Implementierungsentscheidung:

1. **Keine Selbstregistrierung von Pflegekräften.** Es gibt keinen `NURSE`-Useraccount und
   keinen Self-Signup-Flow für Pflegekräfte. Kandidaten existieren ausschließlich als
   CRM-Datensätze (`NurseProfile`) innerhalb der Mandantenwelt einer Agentur — angelegt,
   gepflegt und gelöscht durch deren `AGENCY_ADMIN`-Mitarbeiter.
2. **Keine direkte Sicht der Klinik auf Kandidatendaten.** Kein Endpunkt im `hospital`-Modul
   liefert je echte `NurseProfile`-Felder zurück (siehe Abschnitt 9.4 in
   `03-meta-spec-backend.md` sowie die Hospital-Service-Implementierung, in der
   `matchedCandidates` strukturell ein leeres Array bleibt). Eine Klinik kann eine Anforderung
   melden, aber niemals selbst durch eine Kandidatenliste blättern.
3. **Kein direkter Kontakt Pflegekraft↔Klinik über die Plattform.** Jede Kommunikation und jede
   Übermittlung von Kandidatendaten läuft ausschließlich über die vermittelnde Agentur als
   verantwortliche CRM-Verwalterin. FilNurse stellt das Werkzeug, vermittelt aber selbst nicht.
4. **Agenturen bleiben die rechtlich verantwortliche Vermittlungsstelle.** FilNurse prüft im
   Onboarding-Prozess (Abschnitt 1.2) keine DMW-Lizenz im Sinne einer rechtlichen Garantie,
   sondern führt nur eine kaufmännische Plausibilitätsprüfung durch — die Verantwortung für die
   RA-8042-konforme Lizenzierung und Vermittlungstätigkeit liegt bei der Agentur selbst, nicht
   bei FilNurse.

Jede künftige Funktionserweiterung (z. B. Matching-Automatisierung, Benachrichtigungen) muss
gegen diese vier Punkte geprüft werden, bevor sie umgesetzt wird.
