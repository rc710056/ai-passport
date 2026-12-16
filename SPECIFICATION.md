# The `.passport` Open Specification (v1.0)

> **Goal:** A universal, human-editable, privacy-scoped context standard that works identically for non-coders using web chatbots and developers running autonomous agents.

---

## 1. Core Principles

1. **Compartmentalized by Default:** Context is split into independent `masks` (`work`, `finance`, `health`, `creator`). Exporting for a specific tool only serializes **active** masks.
2. **Anti-Cliché Rules Included:** Every Passport carries `banned_phrases` and `response_contract` rules so AIs stop sounding like generic corporate brochures.
3. **Zero-Lock-In:** Exports cleanly to ChatGPT Custom Instructions, Claude Preferences, Gemini Saved Info, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, and `.passport.json`.

---

## 2. `.passport.json` Schema (v1.0)

```json
{
  "$schema": "https://aipassport.org/schemas/passport-v1.json",
  "version": "1.0.0",
  "holder": {
    "name": "Alex Rivera",
    "role": "Solo SaaS Builder",
    "location_timezone": "IST (UTC+5:30)",
    "communication_style": "Direct, zero fluff, concrete examples first"
  },
  "response_contract": {
    "max_verbosity": "concise",
    "ask_before_guessing": true,
    "banned_phrases": ["delve", "tapestry", "game-changer", "in today's fast-paced world"]
  },
  "masks": {
    "work": {
      "enabled": true,
      "summary": "Building bootstrapped web products with React, Node, SQLite.",
      "rules": ["Prefer zero-dependency solutions", "Skip boilerplate intros"]
    },
    "creator": {
      "enabled": true,
      "summary": "Plain-English storytelling without corporate buzzwords.",
      "rules": ["Short punchy sentences", "Always give real numbers"]
    },
    "finance": {
      "enabled": false,
      "summary": "Conservative cash runway; default currency USD/INR.",
      "rules": ["Always flag hidden recurring fees"]
    },
    "health": {
      "enabled": false,
      "summary": "Night-owl schedule; strength training 3x/week.",
      "rules": ["Keep routines under 35 minutes"]
    }
  }
}
```
