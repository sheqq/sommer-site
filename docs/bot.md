# Sommer Bot

Sommer unterstützt Discord-Communitys bei Levelständen und farbigen Rollen.
Diese Dokumentation beschreibt die Bot-Funktionen; die API-Spezifikation liegt
separat in `docs/api/sommer-facade.yaml`.

## Level und XP

Der Bot verwaltet XP und Levelstände pro Mitglied und Server. Ein Mitglied
startet auf Level 1 mit 0 XP. Für den nächsten Levelaufstieg werden jeweils
`aktuelles Level * 100` XP benötigt; beim Aufstieg wird der XP-Fortschritt auf 0
zurückgesetzt. Der Bot vergibt 10 XP pro Servermitglied höchstens einmal pro
Minute. `/levelstand` zeigt den Fortschritt, `/rangliste` die Server-Topliste.
Die Anwendung speichert die Werte, berechnet aber selbst keine Level.

Mit `/levelrolle hinzufuegen rolle level` werden Rollen definiert, die beim
Erreichen des angegebenen Levels vergeben werden. `/levelrolle entfernen` und
`/levelrolle anzeigen` verwalten die Zuordnungen.

## Selbstrollen und Willkommen

`/selbstrollen-nachricht` veröffentlicht in einem Textkanal eine Auswahl mit bis
zu 20 Rollen. Mitglieder können eine Auswahl anklicken, um die jeweilige Rolle
hinzuzufügen oder zu entfernen.

Mit `/willkommen setzen kanal nachricht bild` wird eine Willkommensnachricht
für neue Mitglieder festgelegt. `bild` ist eine optionale HTTPS-Bild-URL.
Unterstützte Platzhalter sind `{user}`, `{username}`, `{server}` und
`{memberCount}`; `/willkommen deaktivieren` schaltet sie aus.

Administratoren verwalten mit `/verwaltung-rechte hinzufuegen rolle`,
`/verwaltung-rechte entfernen rolle` und `/verwaltung-rechte anzeigen` die
Rollen, die diese Funktionen konfigurieren dürfen. Administratoren haben immer
Zugriff. Ohne freigeschaltete Rollen sind die Funktionen Administratoren
vorbehalten.

## Farbige Rollen

Farbrollen sind serverabhängig. Bevor der Bot eine Farbrolle erstellt, ruft er
die Servereinstellungen ab und fährt nur fort, wenn `colorsEnabled` den Wert
`true` hat.

Serverinhaber können sich auf der Website mit Discord anmelden und die
Einstellung umschalten. Die Website prüft über Discord, dass der angemeldete
Nutzer tatsächlich Inhaber des Servers ist. Ein Eintrag in der
`servers`-Collection gilt als Nachweis, dass der Bot auf dem Server aktiv ist.
Bei jeder Ausführung von `/farbrolle-erstellen` fragt der Bot die aktuelle Einstellung
direkt über die API ab; Änderungen müssen nicht an den Bot gepusht werden.
Geben mehrere Nutzer dieselbe HEX-Farbe an, wird dieselbe Discord-Rolle
wiederverwendet und keinem Nutzer eine zusätzliche Farbrolle erstellt.

Administratoren konfigurieren die maximale Zahl unterschiedlicher Farbrollen
mit `/farbrollen obergrenze anzahl`. Der Standardwert ist 100, zulässig sind
1 bis 250. Eine niedrigere Obergrenze löscht bestehende Rollen nicht; solange
der Bestand das Limit erreicht, werden keine neuen Farbrollen erstellt.

Mit `/farbrollen-rechte hinzufuegen rolle`, `/farbrollen-rechte entfernen rolle`
und `/farbrollen-rechte anzeigen` verwalten Administratoren die Rollen, deren
Mitglieder `/farbrolle-erstellen` verwenden dürfen. Administratoren behalten
immer Zugriff. Wenn keine Rollen freigeschaltet sind, ist `/farbrolle-erstellen`
Administratoren vorbehalten.
Das Limit und die erlaubten Rollen-IDs werden zusammen mit den Guild-Einstellungen
in der `servers`-Collection gespeichert. Levelrollen, Selbstrollen-Nachrichten,
Willkommenskanal und Verwaltungsrollen werden ebenfalls dort gespeichert.

## Serverübersicht

Die Anwendung speichert Server-ID, Namen und Profilbild und zeigt die
registrierten Server auf der Startseite an.

## Projektumfang

Dieses Repository enthält die Webanwendung und die Schnittstelle zum Bot. Die
Discord-Aktionen und die konkrete Vergabe von XP/Leveln laufen im Bot selbst.
