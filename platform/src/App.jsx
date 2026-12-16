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
  Bot,
  UserCheck,
} from 'lucide-react';
import {
  MASK_LABELS,
  PRESET_PASSPORTS,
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
} from './utils/passportEngine';

export default function App() {
  const [passport, setPassport] = useState(() => {
    const fromUrl = decodePassportFromHash(window.location.hash);
    return fromUrl || JSON.parse(JSON.stringify(PRESET_PASSPORTS[0]));
  });
  const [brainDump, setBrainDump] = useState('');
  const [exportTab, setExportTab] = useState('chatgpt');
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

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const copyText = async (text, label) => {
    await navigator.clipboard.writeText(text);
    notify(`${label} copied! Paste directly into your AI.`);
  };

  const handleMintFromDump = () => {
    if (!brainDump.trim()) return;
    setPassport(extractPassportFromDump(brainDump));
    notify('Minted your AI Passport in 1 second!');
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
    notify('Portable Passport URL copied! Bookmark it to access from anywhere.');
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
                .passport v1.0 · Carry Your Context Across Every AI in 3 Seconds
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
              <Link2 size={14} /> Copy Portable URL Link
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div className="hero-left">
            <span className="badge badge-gold">ZERO SETUP · WORKS WITH EVERY AI &amp; AGENT</span>
            <h1>
              Stop re-explaining yourself to <em>every new AI</em>.
            </h1>
            <p className="card-sub" style={{ fontSize: '0.96rem', marginBottom: '1.1rem' }}>
              Paste 3 messy sentences—or pick a starter role—toggle what each AI is allowed to
              see, and copy into ChatGPT, Claude, Gemini, OpenClaw, or Cursor in seconds.
            </p>

            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 600, marginBottom: '0.4rem' }}>
              ⚡ 10-Second Reverse-Extractor (Paste bio or old ChatGPT memory):
            </label>
            <textarea
              rows={2}
              placeholder='e.g., "I am Rahul, building solo SaaS apps with $0 budget. Be blunt, skip fluff, never guess missing numbers, and help me write human landing pages."'
              value={brainDump}
              onChange={(e) => setBrainDump(e.target.value)}
              style={{ marginBottom: '0.6rem' }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-gold" onClick={handleMintFromDump}>
                <Sparkles size={15} /> Mint Passport From Text
              </button>
              {PRESET_PASSPORTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setPassport(JSON.parse(JSON.stringify(p)));
                    notify(`Loaded "${p.holder.name}" starter!`);
                  }}
                >
                  {p.emoji} {p.holder.name}
                </button>
              ))}
            </div>
          </div>

          {/* Live Diplomatic Smart-Card */}
          <div className="passport-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-gold">UNIVERSAL AI PASSPORT · v1.0</span>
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
                Voice: “{passport.holder?.communication_style}”
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.73rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                ACTIVE MASKS ({activeMasks.length}) · HIDDEN ({hiddenMasks.length})
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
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
            </div>
          </div>
        </section>

        <div className="grid-main">
          {/* Left Column: Identity + Compartmentalized Privacy Masks */}
          <div className="card">
            <div className="card-head">
              <div>
                <h2 className="card-title">1. Identity &amp; Privacy Masks</h2>
                <p className="card-sub">
                  Toggle Masks ON/OFF so work AIs never see private health or finance details.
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
                <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Role</label>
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
                          <Unlock size={12} /> Included in Export
                        </>
                      ) : (
                        <>
                          <Lock size={12} /> Shielded (Hidden)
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

          {/* Right Column: Instant Universal Export + Before/After */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="card">
              <div className="card-head">
                <div>
                  <h2 className="card-title">2. Use Anywhere in 3 Seconds</h2>
                  <p className="card-sub">
                    Only your green active Masks are included—zero extra knowledge needed.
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
                        Box 1: “What would you like ChatGPT to know about you?”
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
                        Box 2: “How would you like ChatGPT to respond?”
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
                            exportTab === 'claude' ? 'Claude Preferences' : 'Gemini Saved Info'
                          ),
                          exportTab === 'claude' ? 'Claude Context' : 'Gemini Context'
                        )
                      }
                    >
                      <Copy size={13} /> Copy for {exportTab === 'claude' ? 'Claude' : 'Gemini'}
                    </button>
                  </div>
                  <pre className="code-box">
                    {exportUniversalPrefix(
                      passport,
                      exportTab === 'claude' ? 'Claude Preferences' : 'Gemini Saved Info'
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
                          'Agent Context'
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
                      <Download size={13} /> Download File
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

            <div className="card">
              <h3 className="card-title">Before vs. After Your AI Passport</h3>
              <div className="compare-grid">
                <div
                  style={{
                    background: 'var(--rose-soft)',
                    border: '1px solid rgba(251, 113, 133, 0.3)',
                    borderRadius: '12px',
                    padding: '0.9rem',
                    fontSize: '0.83rem',
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--rose)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Bot size={14} /> Without Passport
                  </div>
                  “Certainly! In today’s fast-paced world, let’s delve into 10 enterprise strategies you can leverage to unlock scalable synergy...”
                </div>

                <div
                  style={{
                    background: 'var(--emerald-soft)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    borderRadius: '12px',
                    padding: '0.9rem',
                    fontSize: '0.83rem',
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--emerald)', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <UserCheck size={14} /> With {passport.holder?.name}’s Passport
                  </div>
                  Speaks directly in your tone, respects your active Masks (hiding private ones), skips banned clichés, and asks before guessing.
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        AI Passport · Open `.passport` v1.0 Standard · Own your context everywhere.
      </footer>
    </div>
  );
}
