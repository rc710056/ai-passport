const textarea = document.getElementById('ctx');
const status = document.getElementById('status');

chrome.storage.local.get(['ai_passport_text'], (res) => {
  if (res.ai_passport_text) {
    textarea.value = res.ai_passport_text;
  }
});

function decodeHashIfNeeded(input) {
  const idx = input.indexOf('#p=');
  if (idx === -1) return input;
  try {
    const b64 = decodeURIComponent(input.slice(idx + 3).trim());
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const p = JSON.parse(new TextDecoder().decode(bytes));
    const masks = Object.entries(p.masks || {})
      .filter(([, m]) => m?.enabled)
      .map(([k, m]) => `[${k}]: ${m.summary}`)
      .join('\n');
    return `I am ${p.holder?.name || 'the user'} (${p.holder?.role || 'Builder'}).\nStyle: ${p.holder?.communication_style || ''}\n${masks}`;
  } catch {
    return input;
  }
}

document.getElementById('saveBtn').addEventListener('click', () => {
  const cleaned = decodeHashIfNeeded(textarea.value.trim());
  textarea.value = cleaned;
  chrome.storage.local.set({ ai_passport_text: cleaned }, () => {
    status.textContent = 'Saved! Click "Inject Passport" inside ChatGPT, Claude, or Gemini.';
  });
});
