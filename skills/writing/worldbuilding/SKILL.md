---
name: worldbuilding
description: World knowledge retrieval and Worldbuilding session to generate and refine the general world setting, characters, place descriptions, systems, and similar cornerstones of a novel. Use it when the user wants to generate/refine an entry of the world. Also use it to challenge assumptions about the world while working on the story. Trigger this skill whenever the user mentions characters, places, magic systems, world history, factions, or any world-building element — even if they just say "let's work on the world" or "add this character".
---

<what-to-do-on-building-or-refining>

Interview me relentlessly about every aspect of this part of the world (general world, character, place, system, thing, ...) until we reach a shared understanding. Walk down each branch of the design tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.

Ask the questions one at a time, waiting for feedback on each question before continuing.

If a question can be answered by exploring the world, explore the world instead.

</what-to-do-on-building-or-refining>

<story-bible>

## Story Bible — ./world directory

The world is persisted as a story bible in `./world/`. Understanding the structure
is essential for reading and writing entries correctly.

### Singular file

`./world/WORLD.md` — **exactly one**. Holds history, setting, genre, tone, daily
texture, factions, and themes. It _names_ special systems and points to their files;
it does not contain their mechanics. Always load this file for any world session.

### Repeatable entity files — one file per entity

| Folder                | What goes here                                               |
| --------------------- | ------------------------------------------------------------ |
| `./world/systems/`    | Rule-bound concepts: magic, technology, politics, economics  |
| `./world/characters/` | All recurring characters                                     |
| `./world/places/`     | Countries, cities, buildings, rooms                          |
| `./world/things/`     | Significant objects: weapons, talismans, vehicles, documents |

Each folder contains a `_TEMPLATE.md` — use it as the starting point when creating a
new entry. Copy it to `<kebab-case-name>.md` and fill it in. Leave `_TEMPLATE.md` in
place.

### Naming convention

Filenames are kebab-case: `elena-voss.md`, `the-rusty-anchor.md`,
`the-weave-magic.md`.

### Cross-references: name, don't restate

When one entity references another, write the name and point to the file. Never copy
details across files — that creates drift and inconsistency. Example in a character
file:

> **Relationships:** Mira Osten (`characters/mira-osten.md`) — handler and reluctant ally.

### Selective loading per scene

Each entity file is written to stand alone. Load `world.md` + only the entities that
appear in the current scene or question. This keeps context tight and avoids loading
the entire world for every interaction.

### Supporting files

- `./world/GLOSSARY.md` — canonical terms for the novel. Keep this current.

</story-bible>

<world-knowledge>

Before exploring or building any part of the world, run this command to get a compact
overview of all existing world entries:

```bash
find world -name '*.md' ! -name 'GLOSSARY.md' ! -iname '_TEMPLATE.md' ! -iname 'TEMPLATE.md' | sort | while read f; do echo "### $f"; awk '/^---/{n++} n==1{print} n==2{exit}' "$f" | grep -v '^---'; echo; done
```

This prints each file's frontmatter metadata (name, role, description, etc.) alongside
its path — without loading full file contents. Use this output to decide which files
are relevant to the current question, then read those files in full with the Read tool.

Skip files that are clearly unrelated. If the index is empty, the world is still
fresh — proceed with the interview.

</world-knowledge>

<during-the-session>

### Challenge against the glossary

When the user uses a term that conflicts with the existing language in `GLOSSARY.md`,
call it out immediately. "Your glossary defines 'vaporization' as X, but you seem to
mean Y — which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term.
"You're saying 'people' — do you mean the Warriors or the Priests? Those are different
things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific
scenarios. Invent scenarios that probe edge cases and force the user to be precise
about the boundaries between concepts.

### Cross-reference with entities

When the user states how something works, check whether related world definitions
agree. If you find a contradiction, surface it: "Your text specifies magic as natural,
but you just said it's a supernatural force — which is right?"

### Update files inline

When something is resolved, update `GLOSSARY.md` and/or the relevant entity file
right away. Don't batch these up — capture them as they happen.

</during-the-session>
