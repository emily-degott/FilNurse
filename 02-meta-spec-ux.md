# FilNurse — Meta-Spec: UX

## 1. Grundprinzip

Zwei sehr unterschiedliche Nutzergruppen (Pflegekräfte PH, Klinik-Personaler DE) plus ein
internes Operator-Team teilen sich eine Plattform. Jede Rolle braucht eine eigene, fokussierte
Oberfläche — keine Einheits-UI mit ausgeblendeten Funktionen je Rolle.

## 2. Rollen & Oberflächen

### 2.1 Pflegekraft-Portal (Bewerberseite)
- **Onboarding-Wizard:** Mehrstufiges Formular (Persönliche Daten → Qualifikation →
  Berufserfahrung → Sprachkenntnisse → Dokumente-Upload → Verfügbarkeit/Präferenzen).
  - Fortschrittsanzeige (Schritt X von Y), Zwischenspeichern als Draft jederzeit möglich.
  - Klare Fehlermeldungen bei fehlenden Pflichtfeldern/Dokumenten.
- **Status-Dashboard:** Eine zentrale "Wo stehe ich gerade"-Ansicht mit Pipeline
  (Eingereicht → In Prüfung → Freigegeben → Sichtbar für Kliniken → Interesse erhalten →
  Interview → Entscheidung).
- **Dokumenten-Center:** Übersicht aller hochgeladenen Dokumente, Status je Dokument
  (akzeptiert/abgelehnt/fehlt), Möglichkeit zum Nachreichen.
- **Benachrichtigungen:** Statuswechsel, Rückfragen vom Operator, Interviewanfragen.
- **Sprache:** Primär Englisch (lingua franca), UI-Texte einfach & klar formuliert
  (niedrige Sprachbarriere berücksichtigen).

### 2.2 Krankenhaus-Portal (Klinikseite)
- **Klinik-Profil & offene Stellen:** Stammdaten der Klinik, Abteilungen, Anzahl gesuchter
  Stellen, Anforderungsprofil.
- **Kandidaten-Suche:** Filter nach Qualifikation, Erfahrung, Sprachlevel, Verfügbarkeit,
  Fachbereich. Kartenansicht mit komprimierten Profilen, Detailansicht bei Klick.
- **Pipeline/Shortlist-Ansicht:** Kanban-artige Übersicht der eigenen Kandidaten
  (Interessiert → Interview angefragt → Interview erfolgt → Angebot → Entschieden).
- **Interview-Anfrage-Flow:** Strukturierter Ablauf statt freier E-Mail (Terminvorschläge,
  Bestätigung, Kalenderintegration optional später).
- **Entscheidungsformular:** Klarer Abschluss-Schritt ("Diese Pflegekraft einstellen") der
  den Status auf beiden Seiten final setzt und Folgeprozess (Onboarding/Übergabe) auslöst.

### 2.3 Operator/Admin-Portal (intern)
- **Review-Queue:** Liste neu eingereichter Formulare zur Prüfung, mit
  Freigeben/Ablehnen/Rückfrage-Aktionen direkt aus der Liste.
- **Fallübersicht je Pflegekraft:** Gesamter Verlauf, alle Dokumente, Kommunikationshistorie,
  manuelle Notizen.
- **Pipeline-Monitoring:** Übersicht über alle laufenden Vermittlungen, Bottleneck-Anzeige
  (z. B. "seit 10 Tagen kein Statuswechsel").
- **Eingriffsmöglichkeit:** Operator kann jederzeit manuell Status ändern, Notizen hinzufügen,
  Beteiligte benachrichtigen.

## 3. Durchgängige UX-Prinzipien

- **Ein Statusmodell, zwei Perspektiven:** Die gleiche Pipeline wird auf Pflegekraft- und
  Klinikseite unterschiedlich dargestellt, aber aus einer einzigen Quelle gespeist (kein
  Doppel-Tracking, keine Inkonsistenzen).
- **Keine Überraschungen:** Jeder Statuswechsel löst eine sichtbare Benachrichtigung aus.
  Nutzer sollen nie "raten" müssen, was als Nächstes passiert.
- **Mobile-first für Pflegekräfte:** Viele Bewerber nutzen primär Smartphones — Formulare und
  Dashboard müssen auf kleinen Screens vollständig nutzbar sein.
- **Desktop-first für Kliniken:** Personalverantwortliche arbeiten typischerweise am Desktop,
  Tabellen-/Filteransichten dürfen hier komplexer sein.
- **Barrierearme Sprache:** Kurze Sätze, keine Fachjargon-Dopplung ohne Erklärung, Tooltips für
  Begriffe wie "Anerkennungsverfahren".
- **Vertrauenssignale:** Pflegekräfte und Kliniken sollen jederzeit sehen, dass ein Mensch
  (Operator) im Hintergrund den Prozess begleitet — kein "Black-Box"-Gefühl.

## 4. Kernbildschirme (v1 Scope)

1. Login/Registrierung (rollenbasiert)
2. Pflegekraft: Onboarding-Wizard (mehrere Schritte)
3. Pflegekraft: Status-Dashboard
4. Klinik: Kandidatensuche & -filter
5. Klinik: Kandidatenprofil-Detailansicht
6. Klinik: Pipeline/Shortlist
7. Operator: Review-Queue
8. Operator: Fallübersicht/Detailansicht
9. Benachrichtigungs-Center (alle Rollen)

## 5. Offene UX-Fragen

- Wie viel Profildetail sehen Kliniken vor erster Kontaktaufnahme (Datenschutz vs. Matching-
  Qualität)?
- Soll es einen Chat/Messaging-Bereich geben oder bleibt Kommunikation strukturiert
  (Formulare/Anfragen statt Freitext)?
- Wie wird Vertrauen bei Pflegekräften aufgebaut, die zum ersten Mal mit so einer Plattform
  interagieren (Onboarding-Erklärvideo? FAQ? Live-Support-Kontakt?)?
