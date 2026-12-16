<div align="center">

# 🛂 AI Passport

### *Stop explaining yourself from scratch to every new AI.*

[**🚀 Try It Live (Zero Install)**](https://rc710056.github.io/ai-passport/) · [**🧩 Chrome Extension**](#-1-click-chrome--edge-extension) · [**📱 Phone QR & Portable URL**](#-ways-to-use-it-in-3-seconds) · [**⚡ CLI Sync**](#-1-command-sync-for-coding-agents)

[![Live App](https://img.shields.io/badge/Live%20Studio-Open%20Now-eab308?style=for-the-badge)](https://rc710056.github.io/ai-passport/)
[![Zero Login](https://img.shields.io/badge/Privacy-Zero%20Login%20%7C%20Local%20Vault-10b981?style=for-the-badge)](#-auto-saved-locally-without-login)
[![Open Spec](https://img.shields.io/badge/Standard-.passport%20v1.0-818cf8?style=for-the-badge)](./SPECIFICATION.md)

<br />

![AI Passport Walkthrough](./assets/ai-passport-demo.gif)

</div>

---

## 💡 Why This Exists

Every time you try a new AI tool—ChatGPT, Claude, Gemini, Perplexity, Cursor, or OpenClaw—you have to re-explain who you are, how you like answers formatted, and what not to do.

**AI Passport fixes that once:**
1. Paste 2–3 quick lines (or **drop your ChatGPT `conversations.json` export**).
2. Turn private sections (**Money**, **Health**) **Hidden** so work tools never see them.
3. Drop your Passport into **any AI chat or coding agent** in 3 seconds.

---

## 🔒 Auto-Saved Locally Without Login

Your Passports save **automatically in your browser (`localStorage`)**—close the tab, come back next week, and your saved profiles are still waiting for you. Create multiple profiles (Work, Personal, Client Pitch) with zero accounts or cloud tracking.

---

## ⚡ Ways to Use It in 3 Seconds

| Method | Best For | How It Works |
| :--- | :--- | :--- |
| **[Live Web Studio](https://rc710056.github.io/ai-passport/)** | Everyone | Copy tailored blocks for ChatGPT (Box 1 & 2), Claude, Gemini, OpenClaw, or Cursor |
| **🧩 [Chrome / Edge Extension](./chrome-extension)** | Daily browser chat users | Adds a floating **`Inject Passport`** button inside ChatGPT, Claude, Gemini & Perplexity |
| **🔖 1-Click Bookmarklet** | Zero-install injection | Drag **Inject AI Passport** to your bookmarks bar; click inside any AI chat |
| **📱 Phone QR & `#p=` URL** | Switching laptop → phone | Scan the QR code or bookmark the `#p=` URL (your data lives inside the link itself) |
| **💻 `bin/sync-passport.mjs`** | Cursor / Claude Code / OpenClaw | Writes `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` into any repo in 1 command |

---

## 🧩 1-Click Chrome / Edge Extension

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the [`chrome-extension/`](./chrome-extension) folder.
4. Click the extension icon, paste your Passport text (or `#p=` URL), and hit **Save**. You’ll now see an **`Inject Passport`** button inside ChatGPT, Claude, Gemini, and Perplexity.

---

## 💻 1-Command Sync for Coding Agents

Download `my.passport.json` from the studio, then run:

```bash
node bin/sync-passport.mjs my.passport.json ./your-project
```

It automatically writes `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` with only your **Shared** sections.

---

## 📸 Screenshots

| Studio & Saved Profiles | Live Exports & Privacy Filter |
| :---: | :---: |
| ![AI Passport Studio Top](./assets/studio-top.png) | ![AI Passport Exports & Tester](./assets/studio-exports.png) |

---

## Run Locally

```bash
cd platform
npm install
npm run dev
```
