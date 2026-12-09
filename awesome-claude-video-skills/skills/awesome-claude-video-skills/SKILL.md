---
name: awesome-claude-video-skills
description: Look up open-source skills and toolkits that let Claude Code and other agents make video (Remotion, HyperFrames, motion graphics, editing, explainers, shorts, avatars, music videos) from the Awesome Claude Video Skills catalog. Use when the user asks which video skill to install, wants one for a task, or wants to compare them.
---

# Awesome Claude Video Skills catalog

Bundled next to this file (snapshot of https://github.com/zhuyansen/awesome-claude-video-skills, CC0):

- `data/skills.json` – `skills[]`: one entry per repo with `repo_full_name`, `path`, `stars`, `description`, `kind`, `security_grade`, `language`, `license`. `kinds[]` maps `kind` ids (general, promo, explainer, editing, shorts, avatar, story, motion, craft, music) to names.
- `data/README.md` – the list as published, including the editors' picks ("Which one to install") and the end-to-end test table ("Tested end to end").

## How to answer

1. Filter `data/skills.json` by `kind` and keywords in `description` (e.g. with `jq` or Python), sort by `stars`.
2. For "which should I install", start from the picks and test table in `data/README.md`.
3. Give the repo link `https://github.com/<repo_full_name>`, its license and `security_grade`. Prefer `safe` entries and say when one is not.
4. Install steps live in each repo's own README; fetch it rather than guessing. The snapshot date is in `generated`; for the latest, point to https://agentskillshub.top/best/claude-video-skills/.
