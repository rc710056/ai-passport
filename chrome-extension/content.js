(() => {
  if (document.getElementById('ai-passport-pill')) return;

  const btn = document.createElement('button');
  btn.id = 'ai-passport-pill';
  btn.type = 'button';
  btn.textContent = 'Inject Passport';
  Object.assign(btn.style, {
    position: 'fixed',
    right: '20px',
    bottom: '84px',
    zIndex: '99999',
    padding: '8px 14px',
    borderRadius: '999px',
    border: '1px solid rgba(234, 179, 8, 0.55)',
    background: '#131627',
    color: '#eab308',
    fontWeight: '600',
    fontSize: '12px',
    fontFamily: 'system-ui, sans-serif',
    cursor: 'pointer',
    boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
  });

  btn.addEventListener('click', () => {
    chrome.storage.local.get(['ai_passport_text'], (res) => {
      const txt = res.ai_passport_text;
      if (!txt) {
        btn.textContent = 'Open extension icon & paste Passport first';
        setTimeout(() => (btn.textContent = 'Inject Passport'), 2400);
        return;
      }

      const inputEl =
        document.querySelector('#prompt-textarea') ||
        document.querySelector('div[contenteditable="true"]') ||
        document.querySelector('textarea');

      if (!inputEl) {
        navigator.clipboard?.writeText(txt);
        btn.textContent = 'Copied! Press Ctrl+V';
        setTimeout(() => (btn.textContent = 'Inject Passport'), 2000);
        return;
      }

      if (inputEl.tagName === 'TEXTAREA') {
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLTextAreaElement.prototype,
          'value'
        )?.set;
        const next = `${txt}\n\n${inputEl.value || ''}`;
        if (setter) setter.call(inputEl, next);
        else inputEl.value = next;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        inputEl.focus();
        inputEl.innerText = `${txt}\n\n${inputEl.innerText || ''}`;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      }

      btn.textContent = 'Passport Injected';
      setTimeout(() => (btn.textContent = 'Inject Passport'), 1800);
    });
  });

  document.body.appendChild(btn);
})();
