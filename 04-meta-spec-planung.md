# FilNurse — Meta-Spec: Planung

## 1. Zweck dieser Datei

Diese Spec bündelt die Projektsteuerung: Vorgehen, Reihenfolge, Abhängigkeiten, Ressourcen
und Entscheidungsmeilensteine. Sie verbindet Roadmap, UX-Spec und Backend-Spec zu einem
ausführbaren Plan.

## 2. Arbeitsweise

- **Iterativ, vertikale Slices statt horizontaler Layer:** Jede Phase liefert ein
  End-to-End-funktionierendes Stück Workflow (nicht erst "alles Backend", dann "alles UI").
- **Spec-getrieben:** Vor jeder neuen Phase wird geprüft, ob Roadmap-, UX- und Backend-Spec
  noch konsistent sind; Abweichungen werden in den jeweiligen Dateien nachgezogen, nicht nur
  im Code entschieden.
- **Reihenfolge der Spec-Konsultation pro Feature:** Roadmap (warum/Priorität) → Backend
  (Datenmodell/Statusmodell) → UX (wie dargestellt) → Implementierung.

## 3. Abhängigkeiten zwischen den Phasen

```
Phase 0 (Fundament)
   └─> Phase 1 (Bewerbungs-Workflow, Pflegekraft-Seite)
          └─> Phase 2 (Klinik-Seite & Matching)
                 └─> Phase 3 (Kommunikation & Transparenz)
                        └─> Phase 4 (Skalierung & Optimierung)
```

- Phase 2 setzt voraus, dass das Statusmodell aus Phase 1 (Case-Status bis
  `visible_to_hospitals`) stabil ist — Änderungen am Statusmodell danach sind teuer
  (Migration bestehender Cases).
- Phase 3 (Benachrichtigungen) kann technisch früh vorbereitet werden (Notification-Tabelle,
  Event-Hooks), sollte aber erst inhaltlich befüllt werden, wenn Phase 1+2 reale
  Statuswechsel erzeugen.

## 4. Meilensteine & Entscheidungspunkte

| Meilenstein | Trigger / Bedingung | Entscheidung, die getroffen werden muss |
|---|---|---|
| M0: Fundament steht | Auth + Rollenmodell + DB-Schema deployt | Tech-Stack final fixiert |
| M1: Erste Pflegekraft kann sich bewerben | Onboarding-Wizard + Dokumenten-Upload live | Pflichtdokumente final definiert |
| M2: Erste Klinik sieht Kandidaten | Suche/Filter + Sichtbarkeits-Gate live | Datenschutz-Gate-Regeln final (was sieht Klinik wann) |
| M3: Erster vollständiger Case "placed" | Kompletter Workflow einmal end-to-end durchlaufen | Übergabeprozess ins Onboarding (Post-Placement) definiert |
| M4: Mehrsprachigkeit/Reporting | Operator-Dashboard mit Pipeline-Metriken | Priorisierung nächster Ausbaustufe |

## 5. Risikomanagement / Vorab-Klärungen

Bevor Phase 1 startet, sollten folgende Punkte geklärt sein (siehe auch offene Fragen in
Roadmap- und Backend-Spec):

1. **Rechtsform der Vermittlung:** Agieren wir als Arbeitsvermittler mit entsprechender
   Erlaubnis (§ 296 SGB III in Deutschland)? Das beeinflusst, welche Daten/Prozesse die
   App zwingend abbilden muss.
2. **Pflichtdokumente final:** Liste der zwingend erforderlichen Nachweise vor
   `visible_to_hospitals` (z. B. Berufsabschluss, Sprachzertifikat B2, Lebenslauf, Pass).
3. **DSGVO/Drittlandtransfer:** Rechtsgrundlage für Datenverarbeitung philippinischer
   Bewerber definieren, bevor produktiv Daten gesammelt werden.

## 6. Priorisierung innerhalb von Phase 1 (Start)

1. Datenmodell + Statusmodell (Backend-Spec Abschnitt 2–3) implementieren und mit
   Test-Daten durchspielen, bevor UI gebaut wird.
2. Onboarding-Wizard (UX-Spec Abschnitt 2.1) als dünner Slice: erst Pflichtfelder ohne
   Validierungslogik, dann Schritt für Schritt verfeinern.
3. Admin-Review-Queue parallel dazu aufbauen, damit eingereichte Test-Cases sofort
   durchgespielt werden können (manuelles Review als Fallback, solange Automatisierung fehlt).
4. Benachrichtigungs-Grundgerüst (nur E-Mail, ein Template) früh einziehen, um das
   Event-Hook-Pattern von Anfang an korrekt zu etablieren statt es nachträglich
   einzubauen.

## 7. Definition of Done je Phase

- **Funktional:** Alle in der Roadmap-Spec für diese Phase genannten Punkte sind als
  End-to-End-Flow nutzbar (nicht nur Backend-Endpunkt vorhanden).
- **Konsistenz:** Keine Abweichung zwischen tatsächlichem Statusmodell im Code und dem in
  der Backend-Spec dokumentierten Modell (Spec wird bei Abweichung aktualisiert).
- **Nachvollziehbarkeit:** Jeder in der Phase neu eingeführte Statuswechsel erzeugt einen
  AuditLog-Eintrag (siehe Backend-Spec Abschnitt 4).

## 8. Nächste konkrete Schritte

1. Offene Vorab-Klärungen aus Abschnitt 5 beantworten (rechtlich, Pflichtdokumente, DSGVO).
2. Tech-Stack aus Backend-Spec final fixieren.
3. Datenmodell als Migration/Schema implementieren.
4. Phase 0 starten.
