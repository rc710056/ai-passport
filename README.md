<div align="center">

# 🛂 AI Passport

### *Carry Your Identity, Voice & Boundaries Across Every AI Tool in 3 Seconds — Zero Setup, Zero Lock-In*

[![Open Standard](https://img.shields.io/badge/Standard-.passport%20v1.0-eab308?style=for-the-badge)](./SPECIFICATION.md)
[![Works Everywhere](https://img.shields.io/badge/Works%20In-ChatGPT%20%7C%20Claude%20%7C%20Gemini%20%7C%20OpenClaw%20%7C%20Cursor-818cf8?style=for-the-badge)](#-works-everywhere-in-3-seconds)
[![Privacy Masks](https://img.shields.io/badge/Privacy-Compartmentalized%20Masks-10b981?style=for-the-badge)](#-why-masks-matter)

**Stop re-explaining who you are every time you open a new AI.**  
**Paste one messy paragraph → Toggle what each AI is allowed to see → Copy into any chat or agentic tool in seconds.**

[Read `.passport` Spec](./SPECIFICATION.md) · [Browse Role Presets](./presets) · [Launch Passport Studio](./platform)

</div>

---

## ⚡ Works Everywhere in 3 Seconds

| Where You're Going | What AI Passport Generates For You (1-Click) | Setup Time |
| :--- | :--- | :--- |
| **ChatGPT** | Exact split *Custom Instructions* ("What should ChatGPT know?" + "How should it respond?") | ~5 sec |
| **Claude** | Clean *Profile Preferences* / Project Context | ~5 sec |
| **Gemini** | Ready-to-save *Saved Info* / *Gem Instructions* | ~5 sec |
| **OpenClaw / Agents** | Plug-and-play `SKILL.md` + `.passport.json` | ~3 sec |
| **Cursor / Claude Code** | Clean `AGENTS.md` / `CLAUDE.md` / `.cursorrules` | ~3 sec |
| **Any Phone / Browser** | **Zero-Server Bookmark Link (`#p=...`)** storing your Passport right in your URL | Instant |

---

## 🛡️ Why "Masks" Matter (Zero-Leak Compartmentalization)

Most people never build a portable AI profile for two reasons:
1. **Onboarding Exhaustion:** Nobody wants to fill out a 40-field questionnaire. *(Our Reverse-Extractor builds your Passport from 3 messy sentences.)*
2. **Context Leakage:** You want your AI to know your coding/work tone **without** leaking your private salary, medical notes, or family details into a work prompt.

**AI Passport solves this with 4 Toggleable Masks:**

```mermaid
flowchart LR
    A[3-Sentence Brain Dump or Role Preset] --> B[AI Passport Vault]
    B --> C{Toggle Active Masks}
    C -->|Work ON, Health OFF| D[Safe Work Export: ChatGPT / Cursor / Claude]
    C -->|Creator ON| E[Voice Export: Zero-Cliché Writing Rules]
    C -->|All Masks| F[Private Local Agent: OpenClaw / Offline]
    B --> G[Shareable #p= Bookmark URL]
```

---

## 📦 What Ships in This Repository

* **[`SPECIFICATION.md`](./SPECIFICATION.md)** — Open `.passport` v1.0 JSON schema with compartmentalized `masks` and strict `anti_patterns`.
* **[`/presets`](./presets)** — 4 instant starter Passports (*Solo Founder, Developer Architect, Fast Learner/Student, Freelance Creator*).
* **[`/platform`](./platform)** — **AI Passport Studio** — zero-backend interactive web app with 10-second Reverse-Extractor, live holographic Passport Card, Mask toggles, Before/After simulator, and 1-click exports for every AI tool.

---

## 🚀 Run Locally

```bash
cd platform
npm install
npm run dev
```
