---
name: awesome-opencode
description: Look up plugins, themes, agents, projects and resources for OpenCode from the Awesome Opencode catalog. Use when the user asks what OpenCode plugins/agents/themes exist, wants one for a task (memory, notifications, auth, MCP...), or wants install steps for one.
---

# Awesome Opencode catalog

The catalog is bundled in `data/` next to this file, one YAML file per entry:

- `data/plugins/` – OpenCode plugins
- `data/agents/` – agents
- `data/themes/` – themes
- `data/projects/` – projects built on or around OpenCode
- `data/resources/` – guides and docs
- `data/examples/` – example configs

Each entry has `name`, `repo`, `tagline`, `description`, and often `tags`, `scope`, `homepage`, `installation`.

## How to answer

1. Search, don't read everything: `grep -ril "<keyword>" data/` (match tags, tagline, description).
2. Open only the matching files and answer with name, repo link, one-line tagline, and the `installation` block when the user wants to install.
3. These are OpenCode extensions. They do not run inside Claude Code; say so if the user seems to expect that, and point to a Claude Code equivalent if you know one.
4. The snapshot may be stale; for the latest list point to https://github.com/awesome-opencode/awesome-opencode.
