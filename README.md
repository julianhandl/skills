# Julians Skills

Persönliche Agent Skills für Claude Code und andere Coding-Agents.

## Installation

Mit [skills.sh](https://skills.sh) (funktioniert mit Claude Code, Cursor, Codex u. a.):

```bash
npx skills@latest add julianhandl/skills
```

Einzelnen Skill installieren:

```bash
npx skills@latest add julianhandl/skills --skill worldbuilding
```

Als Claude Code Plugin:

```
/plugin marketplace add julianhandl/skills
/plugin install julian-skills@julian
```

## Skills

### Writing

- **worldbuilding** – Interview-Session, um Welt, Figuren, Orte und Systeme eines Romans zu entwickeln.

## Neuen Skill hinzufügen

1. Ordner `skills/<kategorie>/<skill-name>/` anlegen mit einer `SKILL.md` (Frontmatter: `name`, `description`).
2. Pfad in `.claude-plugin/plugin.json` unter `skills` eintragen.
3. In dieser README unter „Skills“ auflisten.
4. Committen und pushen – skills.sh findet Skills automatisch im Repo.
