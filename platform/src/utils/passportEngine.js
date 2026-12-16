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
    label: 'Follow up with a client',
    prompt: 'Write a quick email following up on a $3,500 proposal they have not replied to in 5 days.',
  },
  {
    id: 'debug-plan',
    label: 'Debug a slow page',
    prompt: 'My checkout page feels slow on mobile. What should I check first?',
  },
  {
    id: 'week-plan',
    label: 'Plan my week',
    prompt: 'I have 3 big deadlines and low energy. Help me organize Monday to Friday.',
  },
];

const KNOWN_STACK = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'SQLite',
  'Postgres',
  'Tailwind',
  'Docker',
  'Git',
  'Figma',
  'Shopify',
  'Notion',
  'Excel',
  'OpenClaw',
  'Cursor',
];

export function extractPassportFromDump(rawText) {
  const text = (rawText || '').trim();
  const lower = text.toLowerCase();

  const nameMatch = text.match(/(?:i am|i'm|my name is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
  const name = nameMatch ? nameMatch[1] : 'You';

  const foundTools = KNOWN_STACK.filter((t) =>
    new RegExp(`\\b${t.replace('.', '\\.')}\\b`, 'i').test(text)
  );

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

  const concise = /(short|brief|concise|no fluff|direct|bullet|fast|simple|blunt)/i.test(lower);
  const style = concise
    ? 'Keep answers short, skip polite intros, and give real examples first.'
    : 'Plain everyday English, clear next steps, ask before guessing.';

  const hasMoney = /(budget|money|price|cost|salary|finance|invest|save|\$)/i.test(lower);
  const hasHealth = /(sleep|gym|workout|health|diet|burnout|stress)/i.test(lower);

  const workRules = [
    'Ask 2 quick questions if important details are missing',
    'Give concrete next steps instead of vague theory',
  ];
  if (foundTools.length > 0) {
    workRules.unshift(`Primary stack/tools: ${foundTools.join(', ')}`);
  }
  if (/\$0|zero budget|free/i.test(lower)) {
    workRules.push('Prefer $0 / open-source options before paid tools');
  }

  return {
    $schema: 'https://aipassport.org/schemas/passport-v1.json',
    version: '1.0.0',
    id: `custom-${Date.now()}`,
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
        summary: text.slice(0, 260),
        rules: workRules,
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

export function parseChatGptExport(rawJsonText) {
  const parsed = JSON.parse(rawJsonText);

  // If user dropped an existing .passport.json directly
  if (parsed?.holder && (parsed?.masks || parsed?.active_masks)) {
    return {
      ...parsed,
      masks: parsed.masks || parsed.active_masks,
    };
  }

  // Official ChatGPT conversations.json array
  const convos = Array.isArray(parsed) ? parsed : [parsed];
  const userMessages = [];

  for (const conv of convos.slice(0, 60)) {
    const mapping = conv?.mapping || {};
    for (const node of Object.values(mapping)) {
      const msg = node?.message;
      if (msg?.author?.role === 'user' && Array.isArray(msg?.content?.parts)) {
        const text = msg.content.parts.filter((p) => typeof p === 'string').join(' ').trim();
        if (text.length > 8 && text.length < 600) {
          userMessages.push(text);
        }
      }
    }
  }

  if (userMessages.length === 0) {
    throw new Error('Could not find user messages in that JSON file.');
  }

  const combined = userMessages.slice(0, 120).join('\n');
  const passport = extractPassportFromDump(combined);
  const avgLen = Math.round(
    userMessages.reduce((sum, m) => sum + m.length, 0) / userMessages.length
  );

  passport.holder.name = 'Imported From ChatGPT';
  passport.masks.work.summary = `Extracted from ${userMessages.length} real prompts (avg ${avgLen} chars). ${passport.masks.work.rules[0] || ''}`;
  return passport;
}

export async function smartExtractWithKey(rawText, apiKeyConfig) {
  const fallback = extractPassportFromDump(rawText);
  if (!apiKeyConfig?.apiKey || !rawText.trim()) return fallback;

  const prompt = `Extract a clean JSON AI Passport from this user's bio. Return ONLY valid JSON matching: {"name":"","role":"","communication_style":"","work_summary":"","work_rules":[""],"finance_summary":"","health_summary":""}. User text: ${rawText}`;

  try {
    let content = '';
    if (apiKeyConfig.provider === 'gemini') {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKeyConfig.apiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      const data = await res.json();
      content = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKeyConfig.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const data = await res.json();
      content = data?.choices?.[0]?.message?.content || '';
    }

    const match = content.match(/\{[\s\S]*\}/);
    if (!match) return fallback;
    const obj = JSON.parse(match[0]);
    return {
      ...fallback,
      holder: {
        ...fallback.holder,
        name: obj.name || fallback.holder.name,
        role: obj.role || fallback.holder.role,
        communication_style: obj.communication_style || fallback.holder.communication_style,
      },
      masks: {
        ...fallback.masks,
        work: {
          ...fallback.masks.work,
          summary: obj.work_summary || fallback.masks.work.summary,
          rules: Array.isArray(obj.work_rules) && obj.work_rules.length
            ? obj.work_rules
            : fallback.masks.work.rules,
        },
        finance: obj.finance_summary
          ? { ...fallback.masks.finance, summary: obj.finance_summary }
          : fallback.masks.finance,
        health: obj.health_summary
          ? { ...fallback.masks.health, summary: obj.health_summary }
          : fallback.masks.health,
      },
    };
  } catch {
    return fallback;
  }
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
        `### ${MASK_LABELS[k]?.label || k}\n${m.summary}\n${(m.rules || [])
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

export function buildBookmarkletCode(passport) {
  const payload = exportUniversalPrefix(passport, 'Quick Inject');
  const encoded = JSON.stringify(payload);
  const script = `(()=>{const txt=${encoded};const el=document.querySelector('#prompt-textarea, textarea, div[contenteditable="true"]');if(el){if(el.tagName==='TEXTAREA'){el.value=txt+'\\n\\n'+el.value;el.dispatchEvent(new Event('input',{bubbles:true}));}else{el.innerText=txt+'\\n\\n'+el.innerText;el.dispatchEvent(new Event('input',{bubbles:true}));}el.focus();}else if(navigator.clipboard){navigator.clipboard.writeText(txt);alert('AI Passport copied! Paste with Ctrl+V.');}})();`;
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
