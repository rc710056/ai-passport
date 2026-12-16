import soloFounder from '../../../presets/solo-founder.passport.json';
import devArch from '../../../presets/developer-architect.passport.json';
import student from '../../../presets/student-fast-learner.passport.json';
import creator from '../../../presets/freelance-creator.passport.json';

export const PRESET_PASSPORTS = [soloFounder, devArch, student, creator];

export const MASK_LABELS = {
  work: { label: 'Work & Projects', emoji: '💼' },
  creator: { label: 'Writing & Voice', emoji: '✍️' },
  finance: { label: 'Money & Deals', emoji: '💰' },
  health: { label: 'Health & Routine', emoji: '🩺' },
};

export const SAMPLE_TASKS = [
  {
    id: 'cold-email',
    label: 'Draft a follow-up email to a client',
    prompt: 'Write a quick email following up on a $3,500 project proposal they have not replied to in 5 days.',
  },
  {
    id: 'debug-plan',
    label: 'Help me fix a slow feature',
    prompt: 'My checkout page feels slow on mobile. What should I check first?',
  },
  {
    id: 'week-plan',
    label: 'Plan my week without burning out',
    prompt: 'I have 3 big deadlines and zero energy. Help me organize Monday to Friday.',
  },
];

export function extractPassportFromDump(rawText) {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();

  const nameMatch = text.match(/(?:i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  const name = nameMatch ? nameMatch[1] : 'You';

  const isDev = /(code|developer|engineer|react|python|node|git|app|saas)/i.test(lower);
  const isFounder = /(founder|startup|business|bootstrap|product|clients|freelance)/i.test(lower);
  const isStudent = /(student|learn|college|study|exam|beginner)/i.test(lower);

  const role = isFounder
    ? 'Independent Builder'
    : isDev
      ? 'Software Developer'
      : isStudent
        ? 'Student / Self-Taught'
        : 'Everyday AI User';

  const concise = /(short|brief|concise|no fluff|direct|bullet|fast|simple)/i.test(lower);
  const style = concise
    ? 'Keep answers short, skip polite intros, and give real examples first.'
    : 'Plain everyday English, clear next steps, ask before guessing.';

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
          'Ask 2 quick questions if important details are missing',
          'Give concrete next steps instead of vague theory',
        ],
      },
      creator: {
        enabled: true,
        summary: 'Sound like a real person talking, never like a corporate brochure.',
        rules: ['Short sentences, real numbers'],
      },
      finance: {
        enabled: hasMoney,
        summary: 'Watch my cash carefully and point out hidden recurring fees.',
        rules: ['Show free or low-cost options before paid tools'],
      },
      health: {
        enabled: hasHealth,
        summary: 'Protect sleep and keep daily routines realistic.',
        rules: ['No unrealistic hustle schedules'],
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
    `I am ${passport.holder?.name || 'the user'} (${passport.holder?.role || 'Builder'}).`,
    ...active.map(([k, m]) => `[${MASK_LABELS[k]?.label || k}]: ${m.summary}`),
  ].join('\n');

  const rules = active.flatMap(([, m]) => m.rules || []);
  const banned = (passport.response_contract?.banned_phrases || []).join(', ');
  const box2 = [
    `Tone: ${passport.holder?.communication_style}`,
    `Length: ${passport.response_contract?.max_verbosity || 'concise'}.`,
    passport.response_contract?.ask_before_guessing
      ? 'If key facts are missing, ask up to 3 quick questions before guessing.'
      : '',
    rules.length ? `Rules:\n${rules.map((r) => `- ${r}`).join('\n')}` : '',
    banned ? `Avoid these words: ${banned}.` : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  return { box1, box2 };
}

export function exportUniversalPrefix(passport, targetName = 'Claude / Gemini') {
  const { box1, box2 } = exportForChatGPT(passport);
  return `# My AI Context (${targetName})\n\n${box1}\n\n${box2}`;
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
description: Personal context & tone rules for ${passport.holder?.name}.
---

# Context for ${passport.holder?.name} (${passport.holder?.role})

Style: ${passport.holder?.communication_style}
Ask before guessing: ${passport.response_contract?.ask_before_guessing ? 'YES' : 'NO'}
Avoid: ${(passport.response_contract?.banned_phrases || []).join(', ')}

${rulesBlock}
`;
  }

  return `# ${mode} — Personal AI Passport\n\n> Holder: **${passport.holder?.name}** (${passport.holder?.role})\n> Style: ${passport.holder?.communication_style}\n\n${rulesBlock}\n`;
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

// Builds a real 1-click browser bookmarklet that injects active Passport into any open chat input or copies to clipboard
export function buildBookmarkletCode(passport) {
  const payload = exportUniversalPrefix(passport, 'Quick Inject');
  const encoded = JSON.stringify(payload);
  const script = `(()=>{const txt=${encoded};const el=document.querySelector('#prompt-textarea, textarea, div[contenteditable="true"]');if(el){if(el.tagName==='TEXTAREA'){el.value=txt+'\\n\\n'+el.value;el.dispatchEvent(new Event('input',{bubbles:true}));}else{el.innerText=txt+'\\n\\n'+el.innerText;el.dispatchEvent(new Event('input',{bubbles:true}));}el.focus();}else if(navigator.clipboard){navigator.clipboard.writeText(txt);alert('AI Passport copied to clipboard! Paste with Ctrl+V.');}})();`;
  return `javascript:${encodeURIComponent(script)}`;
}

export function simulatePassportPacket(passport, userPrompt) {
  const active = getActiveMaskEntries(passport);
  const hidden = getHiddenMaskEntries(passport);
  const prefix = exportUniversalPrefix(passport, 'Live Request');
  return {
    fullPayloadSent: `${prefix}\n\n---\nUser Question:\n${userPrompt}`,
    sharedCount: active.length,
    blockedLabels: hidden.map(([k]) => MASK_LABELS[k]?.label || k),
    charCount: prefix.length,
  };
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
