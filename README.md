# Julians Skills

Persönliche Agent Skills für Claude Code und andere Coding-Agents.

## Installation

### Claude Code (empfohlen, mit Auto-Update)

```
/plugin marketplace add julianhandl/skills
/plugin install julian-skills@julian
```

Damit sich die Skills selbst aktualisieren, einmalig Auto-Update für den Marketplace einschalten: `/plugin` → Tab **Marketplaces** → `julian` → **Enable auto-update**. Claude Code holt dann beim Start automatisch neue Versionen.

Manuell aktualisieren:

```
/plugin marketplace update julian
/plugin update julian-skills@julian
```

### Codex

```bash
codex plugin marketplace add julianhandl/skills
codex plugin add julian-skills@julian
```

Aktualisiert sich beim Start automatisch.

### GitHub Copilot (CLI und VS Code)

```bash
copilot plugin marketplace add julianhandl/skills
copilot plugin install julian-skills@julian
```

Einmalig Auto-Update in `~/.copilot/settings.json` aktivieren:

```json
{
  "extraKnownMarketplaces": {
    "julian": { "source": { "source": "github", "repo": "julianhandl/skills" }, "autoUpdate": true }
  }
}
```

In VS Code: **Chat: Install Plugin From Source** und `https://github.com/julianhandl/skills` eingeben (aktualisiert täglich).

### Andere Agents (Cursor, Windsurf u. a., manuelle Updates)

Mit [skills.sh](https://skills.sh) werden die Skills als editierbare Kopien ins Projekt geholt:

```bash
npx skills@latest add julianhandl/skills
```

Einzelnen Skill installieren:

```bash
npx skills@latest add julianhandl/skills --skill web-development
```

Updaten mit `npx skills@latest update`; neue Skills kommen per erneutem `add`.

> Pro Agent nur einen Weg wählen. Wer Plugin **und** skills.sh installiert, bekommt jeden Skill doppelt.

## Skills

### Development

- **web-development** – Verbindliche Coding-Standards für Webprojekte: Stack-Wahl (Astro vs. React), Komponentenstruktur, State und Server State, Styling, Accessibility (WCAG 2.2), Testing (Vitest, Playwright) und Backend-Framework.

### Writing

- **technical-writing** – Technische Dokumentation (Spezifikationen, Guides, Prozeduren, Referenzen, Outlines) mit belastbaren Quellen und klarer Struktur schreiben, überarbeiten und unabhängig reviewen.

### Design

- **design-judge** – Review von Designs (Webseiten, Druckprodukte, Dokumente) nach allgemeinen Vorgaben und Usability Tests.

## Neuen Skill hinzufügen

1. Ordner `skills/<kategorie>/<skill-name>/` anlegen mit einer `SKILL.md` (Frontmatter: `name`, `description`).
2. Pfad in `.claude-plugin/plugin.json` unter `skills` eintragen.
3. In dieser README unter „Skills“ auflisten.
4. `version` in `.claude-plugin/plugin.json` erhöhen – nur dann erkennt Claude Code das Update.
5. Committen und pushen – skills.sh findet Skills automatisch im Repo.
