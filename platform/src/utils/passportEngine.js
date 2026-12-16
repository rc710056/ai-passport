import soloFounder from '../../../presets/solo-founder.passport.json';
import devArch from '../../../presets/developer-architect.passport.json';
import student from '../../../presets/student-fast-learner.passport.json';
import creator from '../../../presets/freelance-creator.passport.json';

export const PRESET_PASSPORTS = [soloFounder, devArch, student, creator];

const MASK_LABELS = {
  work: { label: 'Work & Building', emoji: '💼' },
  creator: { label: 'Creator & Voice', emoji: '🎨' },
  finance: { label: 'Finance & Deals', emoji: '💰' },
  health: { label: 'Health & Personal', emoji: '🩺' },
};

export { MASK_LABELS };

export function extractPassportFromDump(rawText) {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();

  const nameMatch = text.match(/(?:i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  const name = nameMatch ? nameMatch[1] : 'Passport Holder';

  const isDev = /(code|developer|engineer|react|python|node|git|app|saas)/i.test(lower);
  const isFounder = /(founder|startup|business|bootstrap|product|clients|freelance)/i.test(lower);
  const isStudent = /(student|learn|college|study|exam|beginner)/i.test(lower);

  const role = isFounder
    ? 'Independent Builder & Founder'
    : isDev
      ? 'Software Developer'
      : isStudent
        ? 'Fast Learner & Student'
        : 'Modern Knowledge Worker';

  const concise = /(short|brief|concise|no fluff|direct|bullet|fast)/i.test(lower);
  const style = concise
    ? 'Direct, concise, concrete examples first—zero corporate fluff.'
    : 'Clear plain English, structured next steps, ask before guessing missing facts.';

  const hasMoney = /(budget|money|price|cost|salary|finance|invest|save|\$)/i.test(lower);
  const hasHealth = /(sleep|gym|workout|health|diet|burnout|stress)/i.test(lower);

  return {
    $schema: 'https://aipassport.org/schemas/passport-v1.json',
    version: '1.0.0',
    id: `custom-${Date.now()}`,
    emoji: '🛂',
    holder: {
      name,
      role,
      location_timezone: 'Local',
      communication_style: style,
    },
    response_contract: {
      max_verbosity: 'concise',
      ask_before_guessing: true,
      banned_phrases: ['delve', 'tapestry', 'game-changer', 'synergy', "it's important to note"],
    },
    masks: {
      work: {
        enabled: true,
        summary: text.slice(0, 220),
        rules: [
          'Do not guess missing context—ask 2 sharp questions first if unclear',
          'Give actionable steps instead of generic theory',
        ],
      },
      creator: {
        enabled: true,
        summary: 'Human, clear voice without AI buzzwords.',
        rules: ['Short sentences, real examples'],
      },
      finance: {
        enabled: hasMoney,
        summary: 'Protect cashflow and flag hidden recurring fees.',
        rules: ['Compare free/open-source options before paid subscriptions'],
      },
      health: {
        enabled: hasHealth,
        summary: 'Protect energy, sleep, and sustainable pace.',
        rules: ['Keep routines practical and realistic'],
      },
    },
  };
}

export function getActiveMaskEntries(passport) {
  return Object.entries(passport.masks || {}).filter(([, m]) => m?.enabled);
}

export function getHiddenMaskEntries(passport) {
  return Object.entries(passport.masks || {}).filter(([, m]) => !m?.enabled);
}

export function exportForChatGPT(passport) {
  const active = getActiveMaskEntries(passport);
  const box1 = [
    `I am ${passport.holder?.name || 'the user'} — ${passport.holder?.role || 'Builder'}.`,
    ...active.map(([k, m]) => `[${MASK_LABELS[k]?.label || k}]: ${m.summary}`),
  ].join('\n');

  const rules = active.flatMap(([, m]) => m.rules || []);
  const banned = (passport.response_contract?.banned_phrases || []).join(', ');
  const box2 = [
    `Style: ${passport.holder?.communication_style}`,
    `Verbosity: ${passport.response_contract?.max_verbosity || 'concise'}.`,
    passport.response_contract?.ask_before_guessing
      ? 'Never guess missing facts—ask up to 3 clarifying questions first.'
      : '',
    rules.length ? `Rules:\n${rules.map((r) => `- ${r}`).join('\n')}` : '',
    banned ? `Never use these clichés: ${banned}.` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return { box1, box2 };
}

export function exportUniversalPrefix(passport, targetName = 'Claude / Gemini') {
  const { box1, box2 } = exportForChatGPT(passport);
  return `# AI Passport Context (${targetName})\n\n## Who I Am (Active Masks Only)\n${box1}\n\n## How To Respond\n${box2}`;
}

export function exportAgentFile(passport, mode = 'AGENTS.md') {
  const active = getActiveMaskEntries(passport);
  const rulesBlock = active
    .map(
      ([k, m]) =>
        `### ${MASK_LABELS[k]?.emoji || ''} ${MASK_LABELS[k]?.label || k}\n${m.summary}\n${(
          m.rules || []
        )
          .map((r) => `- ${r}`)
          .join('\n')}`
    )
    .join('\n\n');

  if (mode === 'SKILL.md') {
    return `---
name: my-ai-passport
description: Portable personal context & communication rules for ${passport.holder?.name}.
---

# User Operating Context: ${passport.holder?.name} (${passport.holder?.role})

Communication style: ${passport.holder?.communication_style}
Ask before guessing: ${passport.response_contract?.ask_before_guessing ? 'YES' : 'NO'}
Banned phrases: ${(passport.response_contract?.banned_phrases || []).join(', ')}

${rulesBlock}
`;
  }

  return `# ${mode} — Personal AI Passport\n\n> Holder: **${passport.holder?.name}** (${passport.holder?.role})\n> Style: ${passport.holder?.communication_style}\n\n## Active Context Masks\n\n${rulesBlock}\n\n## Response Contract\n- Verbosity: ${passport.response_contract?.max_verbosity}\n- Ask before guessing missing details: ${passport.response_contract?.ask_before_guessing}\n- Banned clichés: ${(passport.response_contract?.banned_phrases || []).join(', ')}\n`;
}

export function exportMaskedJson(passport) {
  const filteredMasks = {};
  for (const [k, m] of Object.entries(passport.masks || {})) {
    if (m?.enabled) filteredMasks[k] = m;
  }
  return JSON.stringify(
    {
      $schema: 'https://aipassport.org/schemas/passport-v1.json',
      version: '1.0.0',
      holder: passport.holder,
      response_contract: passport.response_contract,
      active_masks: filteredMasks,
    },
    null,
    2
  );
}

export function encodePassportToHash(passport) {
  const json = JSON.stringify(passport);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return '#p=' + encodeURIComponent(btoa(bin));
}

export function decodePassportFromHash(hash) {
  if (!hash || !hash.startsWith('#p=')) return null;
  try {
    const b64 = decodeURIComponent(hash.slice(3));
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
