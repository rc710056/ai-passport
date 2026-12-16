#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const inputFile = process.argv[2];
if (!inputFile) {
  console.error('Usage: node bin/sync-passport.mjs <path-to.passport.json> [target-dir]');
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(path.resolve(inputFile), 'utf8'));
const targetDir = path.resolve(process.argv[3] || process.cwd());
const masks = raw.active_masks || raw.masks || {};
const enabledMasks = Object.entries(masks).filter(([, m]) => m && m.enabled !== false);

const rulesBody = enabledMasks
  .map(
    ([name, m]) =>
      `## ${name.toUpperCase()}\n${m.summary || ''}\n${(m.rules || [])
        .map((r) => `- ${r}`)
        .join('\n')}`
  )
  .join('\n\n');

const sharedDoc = `# Personal AI Passport — ${raw.holder?.name || 'User'}

Role: ${raw.holder?.role || 'Builder'}
Style: ${raw.holder?.communication_style || 'Direct and clear'}
Ask before guessing: ${raw.response_contract?.ask_before_guessing ? 'Yes' : 'No'}
Banned phrases: ${(raw.response_contract?.banned_phrases || []).join(', ')}

${rulesBody}
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(path.join(targetDir, 'AGENTS.md'), sharedDoc);
fs.writeFileSync(path.join(targetDir, 'CLAUDE.md'), sharedDoc);
fs.writeFileSync(path.join(targetDir, '.cursorrules'), sharedDoc);

console.log(`Synced AI Passport for "${raw.holder?.name || 'User'}" into ${targetDir}:`);
console.log('  - AGENTS.md');
console.log('  - CLAUDE.md');
console.log('  - .cursorrules');
