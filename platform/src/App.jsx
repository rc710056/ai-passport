import React, { useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Sparkles,
  Copy,
  Download,
  Link2,
  Lock,
  Unlock,
  CheckCircle2,
  Bookmark,
  Play,
  ShieldCheck,
} from 'lucide-react';
import {
  MASK_LABELS,
  PRESET_PASSPORTS,
  SAMPLE_TASKS,
  buildBookmarkletCode,
  decodePassportFromHash,
  downloadText,
  encodePassportToHash,
  exportAgentFile,
  exportForChatGPT,
  exportMaskedJson,
  exportUniversalPrefix,
  extractPassportFromDump,
  getActiveMaskEntries,
  getHiddenMaskEntries,
  simulatePassportPacket,
} from './utils/passportEngine';

export default function App() {
  const [passport, setPassport] = useState(() => {
    const fromUrl = decodePassportFromHash(window.location.hash);
    return fromUrl || JSON.parse(JSON.stringify(PRESET_PASSPORTS[0]));
  });
  const [brainDump, setBrainDump] = useState('');
  const [exportTab, setExportTab] = useState('chatgpt');
  const [testPrompt, setTestPrompt] = useState(SAMPLE_TASKS[0].prompt);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('ai_passport_draft_v1', JSON.stringify(passport));
    } catch {
      // ignore storage errors
    }
  }, [passport]);

  const activeMasks = useMemo(() => getActiveMaskEntries(passport), [passport]);
  const hiddenMasks = useMemo(() => getHiddenMaskEntries(passport), [passport]);
  const chatGptBoxes = useMemo(() => exportForChatGPT(passport), [passport]);
  const bookmarkletHref = useMemo(() => buildBookmarkletCode(passport), [passport]);
  const livePacket = useMemo(
    () => simulatePassportPacket(passport, testPrompt),
    [passport, testPrompt]
  );

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const copyText = async (text, label) => {
    await navigator.clipboard.writeText(text);
    notify(`${label} copied! Paste straight into your AI.`);
  };

  const handleMintFromDump = () => {
    if (!brainDump.trim()) return;
    setPassport(extractPassportFromDump(brainDump));
    notify('Done! Your Passport is ready.');
  };

  const toggleMask = (key) => {
    setPassport((prev) => ({
      ...prev,
      masks: {
        ...prev.masks,
        [key]: { ...prev.masks[key], enabled: !prev.masks[key]?.enabled },
      },
    }));
  };

  const updateMaskSummary = (key, value) => {
    setPassport((prev) => ({
      ...prev,
      masks: {
        ...prev.masks,
        [key]: { ...prev.masks[key], summary: value },
      },
    }));
  };

  const copyBookmarkLink = async () => {
    const hash = encodePassportToHash(passport);
    window.history.replaceState(null, '', hash);
    await navigator.clipboard.writeText(window.location.href);
    notify('Saved! Bookmark this URL to open your Passport on any device.');
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <CreditCard size={19} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>AI Passport</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Carry your context into any AI chat or coding agent in seconds
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {toast && (
              <span className="badge badge-emerald">
                <CheckCircle2 size={13} /> {toast}
              </span>
            )}
            <button type="button" className="btn btn-gold btn-sm" onClick={copyBookmarkLink}>
              <Link2 size={14} /> Copy Portable URL
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-left">
            <span className="badge badge-gold">NO ACCOUNT · WORKS EVERYWHERE</span>
            <h1>
              Stop explaining yourself from scratch to <em>every new AI</em>.
            </h1>
            <p className="card-sub" style={{ fontSize: '0.96rem', marginBottom: '1.1rem' }}>
              Write 2–3 quick lines about who you are (or pick a starter below), hide the parts
              you want kept private, and drop your Passport into ChatGPT, Claude, Gemini,
              OpenClaw, or Cursor in seconds.
            </p>

            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 600, marginBottom: '0.4rem' }}>
              Quick Start — paste a few lines about yourself (or old ChatGPT memory):
            </label>
            <textarea
              rows={2}
              placeholder='Example: "I am Rahul, building small web apps on a $0 budget. Keep answers short, skip the hype, and tell me if I am missing something obvious."'
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              style={{ marginBottom: '0.6rem' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-gold" onClick={handleMintFromDump}>
                <Sparkles size={15} /> Build My Passport
              </button>
              {PRESET_PASSPORTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setPassport(JSON.parse(JSON.stringify(p)));
                    notify(`Loaded "${p.holder.name}" preset.`);
                  }}
                >
                  {p.emoji} {p.holder.name}
                </button>
              ))}
            </div>
          </div>

          {/* Live Smart-Card + 1-Click Bookmarklet */}
          <div className="passport-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-gold">MY AI PASSPORT · v1.0</span>
              <span style={{ fontSize: '1.5rem' }}>{passport.emoji || '🛂'}</span>
            </div>

            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', lineHeight: 1.1 }}>
                {passport.holder?.name}
              </div>
              <div style={{ color: 'var(--text-dim)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
                {passport.holder?.role}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.45rem' }}>
                Style: “{passport.holder?.communication_style}”
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                SHARED ({activeMasks.length}) · KEPT PRIVATE ({hiddenMasks.length})
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
                {activeMasks.map(([k]) => (
                  <span key={k} className="badge badge-emerald">
                    <Unlock size={11} /> {MASK_LABELS[k]?.label || k}
                  </span>
                ))}
                {hiddenMasks.map(([k]) => (
                  <span key={k} className="badge badge-rose">
                    <Lock size={11} /> {MASK_LABELS[k]?.label || k} (Hidden)
                  </span>
                ))}
              </div>

              <div
                style={{
                  background: 'rgba(7, 8, 17, 0.55)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '0.65rem 0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                  Drag to Bookmarks Bar to inject into any open AI chat:
                </span>
                <a
                  href={bookmarkletHref}
                  className="btn btn-gold btn-sm"
                  style={{ textDecoration: 'none' }}
                  onClick={(e) => {
                    e.preventDefault();
                    copyText(bookmarkletHref, 'Bookmarklet code');
                  }}
                >
                  <Bookmark size={13} /> Inject AI Passport
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="grid-main">
          {/* Left Column: Identity + Privacy Masks */}
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">1. Choose What Each AI Gets To See</h2>
                <p className="card-sub">
                  Turn private sections off before exporting for work tools.
                </p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Name / Handle</label>
                <input
                  type="text"
                  value={passport.holder?.name || ''}
                  onChange={(e) =>
                    setPassport((p) => ({ ...p, holder: { ...p.holder, name: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>What You Do</label>
                <input
                  type="text"
                  value={passport.holder?.role || ''}
                  onChange={(e) =>
                    setPassport((p) => ({ ...p, holder: { ...p.holder, role: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                How Should AI Talk To You?
              </label>
              <input
                type="text"
                value={passport.holder?.communication_style || ''}
                onChange={(e) =>
                  setPassport((p) => ({
                    ...p,
                    holder: { ...p.holder, communication_style: e.target.value },
                  }))
                }
              />
            </div>

            {Object.entries(passport.masks || {}).map(([key, mask]) => {
              const meta = MASK_LABELS[key] || { label: key, emoji: '🔒' };
              return (
                <div key={key} className={`mask-card ${mask.enabled ? 'active' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>
                      {meta.emoji} {meta.label}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={
                        mask.enabled
                          ? { borderColor: 'var(--emerald)', color: 'var(--emerald)' }
                          : { borderColor: 'var(--rose)', color: 'var(--rose)' }
                      }
                      onClick={() => toggleMask(key)}
                    >
                      {mask.enabled ? (
                        <>
                          <Unlock size={12} /> Shared
                        </>
                      ) : (
                        <>
                          <Lock size={12} /> Hidden
                        </>
                      )}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={mask.summary || ''}
                    onChange={(e) => updateMaskSummary(key, e.target.value)}
                  />
                </div>
              );
            })}
          </div>

          {/* Right Column: Instant Universal Export + Live Packet Check */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-head">
                <div>
                  <h2 className="card-title">2. Drop Into Any AI Tool</h2>
                  <p className="card-sub">
                    Only your green Shared sections are included below.
                  </p>
                </div>
              </div>

              <div className="tab-row">
                {[
                  ['chatgpt', 'ChatGPT'],
                  ['claude', 'Claude'],
                  ['gemini', 'Gemini'],
                  ['openclaw', 'OpenClaw / Skill'],
                  ['agents', 'Cursor / AGENTS.md'],
                  ['json', '.passport.json'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`tab-btn ${exportTab === id ? 'active' : ''}`}
                    onClick={() => setExportTab(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {exportTab === 'chatgpt' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        Settings → Personalization → Box 1
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => copyText(chatGptBoxes.box1, 'ChatGPT Box 1')}
                      >
                        <Copy size={13} /> Copy Box 1
                      </button>
                    </div>
                    <pre className="code-box">{chatGptBoxes.box1}</pre>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        Settings → Personalization → Box 2
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => copyText(chatGptBoxes.box2, 'ChatGPT Box 2')}
                      >
                        <Copy size={13} /> Copy Box 2
                      </button>
                    </div>
                    <pre className="code-box">{chatGptBoxes.box2}</pre>
                  </div>
                </div>
              )}

              {(exportTab === 'claude' || exportTab === 'gemini') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={() =>
                        copyText(
                          exportUniversalPrefix(
                            passport,
                            exportTab === 'claude' ? 'Claude' : 'Gemini'
                          ),
                          exportTab === 'claude' ? 'Claude context' : 'Gemini context'
                        )
                      }
                    >
                      <Copy size={13} /> Copy for {exportTab === 'claude' ? 'Claude' : 'Gemini'}
                    </button>
                  </div>
                  <pre className="code-box">
                    {exportUniversalPrefix(
                      passport,
                      exportTab === 'claude' ? 'Claude' : 'Gemini'
                    )}
                  </pre>
                </div>
              )}

              {(exportTab === 'openclaw' || exportTab === 'agents' || exportTab === 'json') && (
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        copyText(
                          exportTab === 'json'
                            ? exportMaskedJson(passport)
                            : exportAgentFile(
                                passport,
                                exportTab === 'openclaw' ? 'SKILL.md' : 'AGENTS.md'
                              ),
                          'Agent file'
                        )
                      }
                    >
                      <Copy size={13} /> Copy
                    </button>
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={() =>
                        downloadText(
                          exportTab === 'json'
                            ? 'my.passport.json'
                            : exportTab === 'openclaw'
                              ? 'SKILL.md'
                              : 'AGENTS.md',
                          exportTab === 'json'
                            ? exportMaskedJson(passport)
                            : exportAgentFile(
                                passport,
                                exportTab === 'openclaw' ? 'SKILL.md' : 'AGENTS.md'
                              )
                        )
                      }
                    >
                      <Download size={13} /> Download
                    </button>
                  </div>
                  <pre className="code-box">
                    {exportTab === 'json'
                      ? exportMaskedJson(passport)
                      : exportAgentFile(
                          passport,
                          exportTab === 'openclaw' ? 'SKILL.md' : 'AGENTS.md'
                        )}
                  </pre>
                </div>
              )}
            </div>

            {/* Real Interactive Packet & Privacy Inspector */}
            <div className="card">
              <div className="card-head">
                <div>
                  <h3 className="card-title">
                    <Play size={16} color="#eab308" /> 3. Test What Actually Gets Sent
                  </h3>
                  <p className="card-sub">
                    Pick a real task or type your own to inspect your filtered prompt before pasting.
                  </p>
                </div>
                <span className="badge badge-emerald">
                  <ShieldCheck size={12} /> {livePacket.blockedLabels.length} Hidden
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                {SAMPLE_TASKS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setTestPrompt(t.prompt)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                style={{ marginBottom: '0.75rem' }}
              />

              {livePacket.blockedLabels.length > 0 && (
                <div className="badge badge-rose" style={{ marginBottom: '0.65rem', borderRadius: '8px', padding: '0.4rem 0.65rem' }}>
                  Blocked from this prompt: {livePacket.blockedLabels.join(', ')}
                </div>
              )}

              <pre className="code-box" style={{ maxHeight: '210px' }}>
                {livePacket.fullPayloadSent}
              </pre>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        AI Passport · Open `.passport` v1.0 · Your context stays yours.
      </footer>
    </div>
  );
}
