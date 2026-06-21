# 06 — Meta-Spec: Datenschutz, Account-Hygiene & Business Model

> Recherche-Stand: Juni 2026, Web-Recherche (keine Rechtsberatung). Unsichere oder
> einzelfallabhängige Punkte sind explizit als **⚠️ offen** markiert. Vor produktivem
> Einsatz: Prüfung durch Datenschutzbeauftragten / Fachanwalt für Arbeitsrecht
> (Vermittlungsvergütung) — siehe auch `01-meta-spec-roadmap-zielsetzung.md` und
> `05-meta-spec-recruitment-process.md` (offene Punkte zu § 296 SGB III und DSGVO).

## 1. Datenhaltung & DSGVO

### 1.1 Aufbewahrungsfristen je Datenkategorie

| Datenkategorie | Empfohlene Frist | Begründung |
|---|---|---|
| Bewerbungsunterlagen (nicht erfolgreich vermittelt / abgelehnt) | **6 Monate** nach Abschluss des Verfahrens, danach Löschung nach Art. 17 DSGVO | Klagefrist nach AGG (§ 15 Abs. 4 AGG: i. d. R. 2 Monate, in der Praxis als Sicherheitspuffer auf 6 Monate aufgerundet); danach kein legitimer Zweck mehr (Art. 5 Abs. 1 lit. e DSGVO — Speicherbegrenzung) |
| Bewerbungsunterlagen (mit expliziter Talentpool-Einwilligung) | Frist nach Einwilligung, max. 12 Monate, dann Re-Consent erforderlich | Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO ist die einzige Grundlage für eine Aufbewahrung über den ursprünglichen Verfahrenszweck hinaus |
| Kommunikationsdaten (Chat/Nachrichten zwischen Nurse/Hospital/Operator) | Gekoppelt an den zugehörigen Case/Account — gelöscht spätestens mit dem Account bzw. 6 Monate nach Case-Abschluss bei erfolglosem Verfahren | Kein eigenständiger Zweck losgelöst vom Bewerbungs- bzw. Vermittlungsverfahren |
| Abgeschlossene Vermittlungen (erfolgreich — Arbeitsvertrag zustande gekommen) | **10 Jahre** für Vermittlungsvertrag/Rechnung (§ 147 AO, § 257 HGB), **3 Jahre** für sonstige vermittlungsbezogene Aufzeichnungen ab Geschäftsjahresende (handelsrechtliche Regelverjährung) | Steuer-/handelsrechtliche Aufbewahrungspflicht überlagert die datenschutzrechtliche Löschpflicht — hier gilt die *längere* gesetzliche Pflicht, nicht die DSGVO-Minimalfrist |
| Account-Stammdaten (Name, E-Mail, Rolle) eines aktiven Accounts | Solange der Account aktiv/nicht gelöscht ist | Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO) für die Nutzung der Plattform |

⚠️ **Offen**: Ob Kommunikationsdaten in einem abgeschlossenen *erfolgreichen* Vermittlungsfall
ebenfalls unter die 10-Jahres-Pflicht fallen (weil Teil der Vermittlungsdokumentation) oder
separat nach der kürzeren DSGVO-Frist gelöscht werden dürfen, ist nicht abschließend geklärt —
pragmatisch: an den Vermittlungsvertrag koppeln, da im Streitfall beweisrelevant.

### 1.2 Wer darf löschen

- **User selbst (Art. 17 DSGVO)** — jederzeit per Self-Service-Endpunkt (`DELETE /auth/account`,
  siehe Abschnitt 3.1). Greift unabhängig von Status (aktiv/inaktiv), sofern keine
  überwiegende gesetzliche Aufbewahrungspflicht entgegensteht (Art. 17 Abs. 3 lit. b DSGVO —
  z. B. die 10-Jahres-Pflicht bei abgeschlossenen Vermittlungen).
- **Operator** — manuelle Löschung bei berechtigtem Anlass (z. B. Betrugsverdacht nach
  abgeschlossener Prüfung, DSGVO-Auskunftsersuchen eines Dritten). Muss dokumentiert werden
  (Rechtsgrundlage + Zeitpunkt im AuditLog, siehe Abschnitt 3.5).
- **Automatisiert nach Fristablauf** — Cron-Job, der Accounts/Dokumente löscht, deren
  Aufbewahrungsfrist (Abschnitt 1.1) abgelaufen ist. Für den MVP als Stub vorgesehen
  (Abschnitt 3.1), produktiv täglich laufend.

### 1.3 Speicherort der Dokumente

- **Dev**: lokaler Dateisystem-Pfad (`apps/api/uploads/` o. ä.) — ausreichend für lokale
  Entwicklung, keine Verschlüsselung/Redundanz nötig.
- **Production-Empfehlung**: S3-kompatibler Object Storage in einer **EU-Region**
  (z. B. AWS `eu-central-1`, Hetzner Object Storage, oder ein deutscher Anbieter) —
  Verschlüsselung at-rest, signierte URLs mit kurzer Gültigkeit statt öffentlicher Links.
- **Drittland-Transfer-Problematik Philippinen ↔ EU**: Die DSGVO greift bereits, weil die
  *Verarbeitung* (Speicherung, Anzeige im Klinik-Dashboard) in der EU erfolgt — der Wohnsitz
  der betroffenen Pflegekraft auf den Philippinen ändert daran nichts. Kritisch wird es erst,
  wenn Daten *aus* der EU-Infrastruktur heraus an Dienstleister/Server **in** den Philippinen
  übermittelt werden (z. B. lokale Partneragentur mit Lesezugriff auf Dokumente, Support-Team
  vor Ort) — die Philippinen haben **keinen Angemessenheitsbeschluss** der EU-Kommission nach
  Art. 45 DSGVO. In diesem Fall sind **Standardvertragsklauseln (SCC, Fassung 2021)** plus ein
  Transfer Impact Assessment nach Schrems II erforderlich.
- ⚠️ **Offen**: Ob FilNurse im Zielbild eine lokale philippinische Partneragentur mit
  Datenzugriff vorsieht (z. B. für Dokumenten-Vorprüfung vor Ort) ist noch nicht entschieden —
  falls ja, wird ein SCC-Vertrag mit dieser Stelle Pflicht.

## 2. Account-Hygiene

### 2.1 Verhinderung von Mehrfach-Accounts

E-Mail-Uniqueness allein reicht nicht (Wegwerf-Adressen, mehrere private Mailadressen).
Empfohlene Kombination:

- **Rate Limiting auf Registrierung**: max. 3 Registrierungen pro IP pro Stunde (siehe
  Abschnitt 3.4) — verhindert automatisiertes Massen-Anlegen, nicht aber gezieltes manuelles
  Mehrfach-Registrieren.
- **IP-Tracking je Account**: Registrierungs-IP (und optional Login-IPs) im AuditLog
  protokollieren — erlaubt dem Operator nachträglich Cluster verdächtiger Accounts zu
  erkennen, ohne automatisiert zu blockieren (IP-Adressen sind kein zuverlässiges
  1:1-Identitätsmerkmal, z. B. Familien-WLAN, mobile Netze mit NAT).
- **Dokumenten-Duplikat-Erkennung**: Abgleich eindeutiger Dokumentennummern (Reisepass-Nummer,
  PRC-Lizenznummer, NBI-Clearance-Nummer — siehe `05-meta-spec-recruitment-process.md`
  Abschnitt 1.1) über alle Accounts hinweg. Eine identische Nummer auf zwei verschiedenen
  Accounts ist ein starkes Signal für einen Mehrfach-Account und sollte den Operator zur
  manuellen Prüfung auffordern, statt automatisiert zu sperren (False-Positive-Risiko bei
  Tippfehlern).

⚠️ **Offen**: Dokumenten-Duplikat-Erkennung setzt strukturierte Erfassung der Dokumentennummern
voraus (aktuell werden Dokumente nur als Datei-Uploads gespeichert) — das ist ein eigenständiges
Datenmodell-Thema, nicht Teil dieses Builds.

### 2.2 Inaktive Nutzer

- **Tracking**: `lastActiveAt` wird bei jedem Login aktualisiert (siehe Abschnitt 3.2).
- **Erkennung**: `GET /operator/users/inactive?days=90` listet Accounts ohne Login seit X Tagen.
- **Automatische Deaktivierung**: Empfehlung für Production — nach 12 Monaten Inaktivität
  automatische Status-Änderung auf `suspended` (nicht `deleted`, da Daten ggf. noch unter
  einer Aufbewahrungsfrist stehen) mit vorheriger Benachrichtigung. Für den MVP nur die
  Lese-Funktion (Abschnitt 3.3), keine automatische Deaktivierung.

### 2.3 Sperrbedingungen durch Operator

- **Rechtsgrundlage**: Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse — Plattformintegrität,
  Betrugsprävention) bzw. Verstoß gegen die Nutzungsbedingungen (Vertragsverletzung,
  Art. 6 Abs. 1 lit. b).
- **Konsequenzen für Daten**: Sperrung (`status: 'suspended'`) ≠ Löschung — Daten bleiben
  innerhalb der regulären Aufbewahrungsfrist erhalten, da eine Sperrung oft gerade *wegen*
  eines laufenden Prüfvorgangs erfolgt (Daten dürfen nicht vorab verschwinden). Login wird
  mit klarer Fehlermeldung verweigert.
- Jede Statusänderung wird im AuditLog mit Operator-ID, Zeitpunkt und Grund protokolliert.

### 2.4 Änderbarkeit von Feldern

| Feld | Änderbarkeit | Begründung |
|---|---|---|
| `displayName` | Einmalig frei änderbar nach Verifikation, danach nur mit erneuter Verifikation/Operator-Review | Verhindert "Identitätswäsche" nach bereits eingereichten Dokumenten (Dokumente lauten auf den Namen zum Zeitpunkt der Prüfung) |
| `email` | Änderbar, aber nur über erneuten Double-Opt-In-Flow (neue Adresse muss bestätigt werden, bevor sie aktiv wird) | E-Mail ist der primäre Login- und Kommunikationskanal — eine unbestätigte Änderung wäre ein Account-Takeover-Vektor |
| Dokumente (Pass, PRC-Lizenz, etc.) | Jederzeit ersetzbar | Dokumente können ablaufen oder sich ändern (z. B. neuer Reisepass) — Aktualität ist hier wichtiger als Änderungssperre |
| Sonstige Profilfelder (Kontaktdaten, Skills, Klinik-Stammdaten) | Frei änderbar | Kein Missbrauchspotenzial, das eine Sperre rechtfertigt |

Jede Änderung an einem der oben genannten Felder schreibt einen `AuditLog`-Eintrag
(siehe Abschnitt 3.5).

## 3. Business Model

### 3.1 Gängige Preismodelle deutscher Pflegevermittlungsagenturen

Recherchierte Anbieter (PhilCurae, SM Care Solutions, Philmanpower, True Care, Sanapol)
arbeiten überwiegend mit folgenden Modellen:

1. **Einmalige Vermittlungspauschale (dominant)**: i. d. R. **6.000–10.000 € einmalig**,
   gezahlt von der **Klinik** bei erfolgreichem Vertragsabschluss mit der Pflegekraft. Teils
   als "All-inclusive"-Paket inkl. Sprachkurs-/Anerkennungsbegleitung beworben.
2. **Monatspauschale**: seltener im Pflege-Auslandsrecruiting, eher bei klassischer
   Zeitarbeit/Arbeitnehmerüberlassung (laufende Gebühr statt Einmalzahlung).
3. **Erfolgsprovision als % vom Jahresgehalt**: im klassischen White-Collar-Recruiting verbreitet
   (häufig 20–30 % Jahresbrutto), in der recherchierten Pflegevermittlung **nicht** als
   Standard erkennbar — die Branche bepreist eher pauschal pro Vermittlungsfall.

### 3.2 Rechtliche Machbarkeit

- **§ 296 SGB III** regelt den Vermittlungsvertrag zwischen privatem Vermittler und
  **Arbeitsuchendem** (hier: die Pflegekraft) — nicht das Verhältnis zum Arbeitgeber. Zentrale
  Einschränkungen, falls die Pflegekraft selbst zahlen soll:
  - Vergütung darf **nur bei Erfolg** verlangt werden (Vermittlung führt zu einem
    Arbeitsvertrag) — kein Vorschuss zulässig.
  - Vergütung inkl. USt. ist auf **max. 2.000 €** begrenzt (Bezug: Vermittlungsgutschein-Logik
    nach § 421g Abs. 2 SGB III).
  - Schriftform ist zwingend, inkl. Ausweis der Vergütung im Vertrag.
- **Konsequenz für FilNurse**: Ein Geschäftsmodell, das die **Klinik** (Arbeitgeber) statt der
  Pflegekraft bepreist, unterliegt § 296 SGB III **nicht** — das deckt sich mit der
  recherchierten Branchenpraxis (Abschnitt 3.1) und ist der rechtlich unkompliziertere Weg.
  Würde stattdessen die Pflegekraft direkt zahlen, müsste die 2.000-€-Grenze und das
  Vorschussverbot eingehalten werden — bei den recherchierten Marktpreisen von 6.000–10.000 €
  wäre das nicht über die Pflegekraft finanzierbar.

⚠️ **Offen**: Ob die 2.000-€-Grenze des § 296 SGB III tatsächlich 1:1 auf die Vermittlung
ausländischer Fachkräfte mit Anerkennungsverfahren anwendbar ist, oder ob Sonderregelungen
(z. B. im Rahmen von Förderprogrammen wie Triple Win) abweichende Sätze zulassen, ist
einzelfallabhängig — für die MVP-Entscheidung aber ohnehin irrelevant, da das Geschäftsmodell
ausschließlich auf die Klinik abzielt (siehe MVP-Empfehlung unten).

### 3.3 MVP-Empfehlung

**Einmalige Vermittlungspauschale, gezahlt von der Klinik bei Vertragsabschluss mit der
Pflegekraft.** Begründung:

- Entspricht der gelebten Branchenpraxis (Abschnitt 3.1) — keine Erklärungsarbeit am Markt nötig.
- Umgeht die Beschränkungen des § 296 SGB III vollständig, da die Pflegekraft nicht zahlt.
- Einfach abzubilden: ein `Invoice`/`PlacementFee`-Datensatz pro abgeschlossenem Case,
  ausgelöst beim Status-Übergang "Vertrag unterschrieben" — kein laufendes
  Abrechnungssystem (Monatspauschale) nötig, keine variable Berechnung (Erfolgsprovision %
  Jahresgehalt) mit den damit verbundenen Streitpotenzialen über die Gehaltsbasis.

Nicht Teil dieses Builds (Backend-Implementierung der Rechnungsstellung selbst) — die
Empfehlung dient als Grundlage für eine spätere Abrechnungs-Spec.

## SaaS-Pivot (Zyklus N)

> Strategischer Kurswechsel (siehe `01-meta-spec-roadmap-zielsetzung.md`): FilNurse wird zur
> B2B-SaaS-Plattform für Vermittlungsagenturen. Die Abschnitte 3.1–3.3 oben beschreiben weiterhin
> korrekt, wie die **Agentur** ihre eigene Klinik-Vermittlung bepreist (Vermittlungspauschale
> Klinik → Agentur, § 296 SGB III bleibt dort relevant, da die Agentur Vermittler gegenüber der
> Pflegekraft ist). Dieser Abschnitt behandelt das **neue, zusätzliche Geschäftsmodell von
> FilNurse selbst**: was FilNurse der Agentur für die Plattformnutzung in Rechnung stellt.

### 4.1 Rechtliche Einordnung: FilNurse ↔ Agentur ist kein Vermittlungsverhältnis

§ 296 SGB III regelt den Vermittlungsvertrag zwischen Vermittler und **Arbeitsuchendem**
(Abschnitt 3.2). Im SaaS-Modell ist die Agentur — nicht die Pflegekraft — der Vertragspartner
von FilNurse, und Gegenstand des Vertrags ist **Software-Nutzung**, keine
Arbeitsvermittlung. § 296 SGB III ist auf das Verhältnis FilNurse↔Agentur damit **nicht
anwendbar** — die 2.000-€-Grenze und das Vorschussverbot betreffen weiterhin nur das
Verhältnis Agentur↔Pflegekraft, falls die Agentur dort direkt abrechnet (unverändert zu
Abschnitt 3.2). FilNurse selbst unterliegt allgemeinem Vertragsrecht (B2B-SaaS-AGB,
keine Sonderregeln aus dem SGB III).

### 4.2 Gängige Preismodelle für B2B-Recruiting-/Agentur-Software (Recherche)

Vertikale Recruiting-/ATS-Software (z. B. Bullhorn, JobAdder, Loxo) und allgemeine B2B-SaaS
für KMU-Agenturen dieser Größenordnung arbeiten überwiegend mit drei Mustern:

1. **Reines Seat-/Per-User-Modell**: monatlicher Fixpreis pro aktivem Agentur-Mitarbeiter
   (typisch 30–150 €/Seat/Monat im Recruiting-Software-Markt). Planbar für beide Seiten,
   aber unabhängig vom tatsächlichen Vermittlungsvolumen — eine kleine Agentur mit 2 Admins
   und 50 aktiven Kandidaten zahlt gleich viel wie eine mit 2 Admins und 5 Kandidaten.
2. **Tiered-Plan nach Nutzungsvolumen**: Preisstufen gestaffelt nach Anzahl aktiver
   Nurse-Profile bzw. laufender Cases (z. B. „bis 25 aktive Profile", „bis 100", „unlimitiert").
   Üblich bei Vertikal-SaaS für Agenturen mit stark variierender Größe — bildet die tatsächliche
   Plattformnutzung besser ab als reine Seat-Zahl.
3. **Hybrid aus Basisgebühr + Erfolgskomponente**: niedrige monatliche Grundgebühr (deckt
   Plattform-Fixkosten) plus kleiner Fixbetrag pro erfolgreich vermitteltem Case
   („Placement-Fee" an FilNurse, **nicht** zu verwechseln mit der Vermittlungspauschale, die
   die Agentur von der Klinik erhält). Üblich, wenn der SaaS-Anbieter Vertrauen in den
   eigenen Produktnutzen signalisieren will (Einnahmen korrelieren mit Kundennutzen), bei
   gleichzeitig planbarer Mindesteinnahme für den Anbieter.

### 4.3 MVP-Empfehlung

**Hybrid-Modell (Muster 3): niedrige monatliche Grundgebühr pro Agentur, gestaffelt nach
Tier (Anzahl aktiver Nurse-Profile), plus geringe Placement-Fee pro erfolgreich vermitteltem
Case.** Begründung:

- Reines Seat-Modell passt schlecht zu Agenturen mit wenigen Mitarbeitern, aber vielen
  Kandidaten (typisches Bild kleiner philippinischer Vermittlungsagenturen) — würde den
  tatsächlichen Plattformnutzen nicht abbilden.
- Reines Volumen-Tiering allein gibt FilNurse keinen Anteil am eigentlichen
  Geschäftserfolg der Agentur und macht den Umsatz stark abhängig von Tier-Sprüngen.
- Die Placement-Fee-Komponente ist bewusst **klein und fix** (kein Prozentsatz der
  6.000–10.000-€-Vermittlungspauschale aus Abschnitt 3.1) — FilNurse ist
  Werkzeug-Anbieter, nicht Umsatzbeteiligter am Vermittlungsgeschäft der Agentur; ein
  prozentualer Anteil würde FilNurse faktisch zum Mit-Vermittler machen und (je nach
  Vertragsgestaltung) eine eigene Prüfung unter Vermittlungsrecht nötig machen, die durch die
  reine SaaS-Einordnung (Abschnitt 4.1) gerade vermieden werden soll.
- **Free Trial**: 30 Tage, volle Funktionalität, keine Kreditkarte nötig — Standard im
  B2B-SaaS-Markt, reduziert Einstiegshürde für die Operator-geprüfte Agentur.
- **Kündigung**: monatlich kündbar (kein Jahresvertrag im MVP), Datenlöschung der Agentur-Daten
  nach Kündigung folgt denselben Fristen wie Abschnitt 1.1 (Bewerbungsunterlagen,
  abgeschlossene Vermittlungen) — die Agentur-Kündigung beendet den SaaS-Vertrag, nicht
  automatisch die gesetzlichen Aufbewahrungspflichten für die darunterliegenden Nurse-/Case-
  Daten.

⚠️ **Offen**: Konkrete Tier-Grenzen und Eurobeträge sind eine kommerzielle Entscheidung, keine
rechtliche — hier nicht vorweggenommen. Details zu Tenant-Onboarding, Trial-Ablauf und
Agentur-Portal-Umfang: siehe `07-meta-spec-saas-multitenancy.md` Abschnitt 2.
