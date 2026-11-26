# Changelog

This file tracks API-contract and application changes separately. The version
sources remain `docs/api/sommer-facade.yaml` for the API and `package.json` for
the app.

## API

### Unreleased

- Servereinstellungsänderungen lösen keinen Bot-Webhook mehr aus.
- Guild-Updates können nicht mehr wegen einer fehlgeschlagenen Benachrichtigung
  mit HTTP 502 fehlschlagen.
- Guild-Einstellungen speichern jetzt das Farbrollenlimit und die für
  `/farbrolle-erstellen`
  freigeschalteten Rollen-IDs.
- Guild-Einstellungen speichern Levelrollen, Selbstrollen-Nachrichten,
  Willkommenskanal und Verwaltungsrollen für den Bot.
- Willkommensnachrichten können jetzt optional eine HTTPS-Bild-URL enthalten.
- Leveldaten speichern aktuellen Level-XP-Fortschritt; Levelaufstiege benötigen
  `Level * 100` XP und setzen den Fortschritt auf 0 zurück.

### 0.0.3 — 2026-11-19

- Servereinstellungsänderungen werden an den Bot-Webhook gesendet.
- Bei fehlgeschlagener Bot-Benachrichtigung meldet `PUT /guild/{guildId}` den
  Fehler mit HTTP 502; die Einstellung ist zu diesem Zeitpunkt bereits gespeichert.

### 0.0.2 — 2026-11-19

- Serverdaten enthalten jetzt den Namen und das Profilbild (`iconUrl`).

### 0.0.1 — 2026-11-19

- Added endpoints to create, retrieve, and update server settings.
- The bot can retrieve `colorsEnabled` and must check that it is `true` before
  creating a colored Discord role.

## App

### Unreleased

- Die Website benötigt keine Bot-Webhook-Konfiguration mehr.

### 0.0.3 — 2026-11-19

- Serverinhaber können sich über Discord anmelden und `colorsEnabled` in der
  Serverliste umschalten.
- Änderungen werden über einen konfigurierbaren Webhook an den Bot gesendet.
- OAuth und Webhook-Konfiguration werden über Umgebungsvariablen bereitgestellt.

### 0.0.2 — 2026-11-19

- Die Startseite erklärt jetzt Level-/XP-Verwaltung und Farbrollen statt die
  API-Endpunkte in den Vordergrund zu stellen.
- `docs/bot.md` dokumentiert die Bot-Funktionen und grenzt sie von der API ab.
- Die Statusanzeige „API-Grundgerüst“ wurde durch „Discord-Bot“ ersetzt.

### 0.0.1 — 2026-11-19

- Servernamen und Profilbilder werden gespeichert und in der Serverliste
  angezeigt.

### 0.0.0 — 2026-11-19

- Added MongoDB persistence for servers and the corresponding API operations.
- Replaced the home-page endpoint list with a live list of saved servers,
  including their `colorsEnabled` status.
- No package dependencies changed for these features.

## Versioning and documentation

- Update the API version in `docs/api/sommer-facade.yaml` when the API contract
  changes; this file is the source of truth. Then run `npm run generate` and
  keep `README.md` in sync. Do not edit `src/generated/api` manually.
- Update the app version in `package.json` when releasing an app change, and
  add a dated entry under **App** above.
- Record dependency changes under the relevant **App** version, including the
  package name, old and new versions, and reason. Use npm to update
  `package.json` and `package-lock.json`.
