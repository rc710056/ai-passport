# 🛂 AI Passport

**Stop explaining who you are every time you open a new AI.**

👉 **Try It Live (No Install):** https://rc710056.github.io/ai-passport/

Write 2–3 lines about how you work, toggle which parts of your life stay private, and carry your context into **ChatGPT, Claude, Gemini, OpenClaw, Cursor, or Claude Code** in a few seconds.

---

## 👀 How It Looks

![AI Passport Studio](./assets/studio-top.png)

![AI Passport Exports & Live Filter](./assets/studio-exports.png)

---

## ⚡ 3 Ways People Actually Use It

1. **1-Click Browser Bookmarklet (Fastest):**  
   Drag the **Inject AI Passport** button from the studio to your bookmarks bar. Whenever you’re inside ChatGPT, Claude, or Gemini, click it once—it drops your active context right into the chat box (or copies it cleanly).
2. **Shareable `#p=` Bookmark Link:**  
   Click **Copy Portable URL**. Your Passport is encoded straight into the link itself—no account, no login, no server storing your personal info. Open that link on your phone or work laptop anytime.
3. **1-Command Sync for Coding Agents (`bin/sync-passport.mjs`):**  
   Download `my.passport.json` and run one command in any project folder to generate `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` at once:
   ```bash
   node bin/sync-passport.mjs my.passport.json ./your-project
   ```

---

## 🛡️ Privacy Masks (Share Work, Hide Personal)

You don’t want a work coding tool reading your health notes or personal budget.  
Flip **Work**, **Writing**, **Money**, or **Health** on or off in one click—everything marked **Hidden** is stripped out before you copy or export.

---

## 📂 What’s Inside

* **`/platform`** — The web studio (runs locally or on any static host, zero backend).
* **`/bin/sync-passport.mjs`** — Zero-dependency CLI to write `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` from one `.passport.json`.
* **`/presets`** — Ready-to-use starters (*Solo Founder, Developer, Student, Freelancer*).
* **`SPECIFICATION.md`** — Simple `.passport` v1.0 JSON format.

## Run Locally

```bash
cd platform
npm install
npm run dev
```
