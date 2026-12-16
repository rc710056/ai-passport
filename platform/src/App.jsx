import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  Link2,
  Lock,
  Unlock,
  CheckCircle2,
  Bookmark,
  QrCode,
  Upload,
  Plus,
  Trash2,
  KeyRound,
  X,
  Sparkles,
} from 'lucide-react';
import {
  ExportDockIcon,
  MaskShieldIcon,
  PacketScanIcon,
  PassportCrest,
} from './components/PassportIcons';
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
  parseChatGptExport,
  simulatePassportPacket,
  smartExtractWithKey,
} from './utils/passportEngine';

const VAULT_STORAGE_KEY = 'ai_passport_vault_v2';
const BYOK_STORAGE_KEY = 'ai_passport_byok_v1';

function loadInitialVault() {
  const fromUrl = decodePassportFromHash(window.location.hash);
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        if (fromUrl) {
          const exists = parsed.profiles.some((p) => p.id === fromUrl.id);
          return exists
            ? { ...parsed, activeId: fromUrl.id }
            : { profiles: [fromUrl, ...parsed.profiles], activeId: fromUrl.id };
        }
        return parsed;
      }
    }
  } catch {
    // ignore corrupt storage
  }
  const starter = fromUrl || JSON.parse(JSON.stringify(PRESET_PASSPORTS[0]));
  return { profiles: [starter], activeId: starter.id };
}

export default function App() {
  const [vault, setVault] = useState(loadInitialVault);
  const [brainDump, setBrainDump] = useState('');
  const [exportTab, setExportTab] = useState('chatgpt');
  const [testPrompt, setTestPrompt] = useState(SAMPLE_TASKS[0].prompt);
  const [toast, setToast] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [apiKeyConfig, setApiKeyConfig] = useState(() => {
    try {
      const raw = localStorage.getItem(BYOK_STORAGE_KEY);
      return raw ? JSON.parse(raw) : { provider: 'gemini', apiKey: '' };
    } catch {
      return { provider: 'gemini', apiKey: '' };
    }
  });

  const fileInputRef = useRef(null);

  const passport = useMemo(
    () => vault.profiles.find((p) => p.id === vault.activeId) || vault.profiles[0],
    [vault]
  );

  // Auto-save every edit to browser localStorage with zero login
  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // ignore quota errors
    }
  }, [vault]);

  useEffect(() => {
    try {
      localStorage.setItem(BYOK_STORAGE_KEY, JSON.stringify(apiKeyConfig));
    } catch {
      // ignore
    }
  }, [apiKeyConfig]);

  const setPassport = (updater) => {
    setVault((prev) => {
      const current = prev.profiles.find((p) => p.id === prev.activeId) || prev.profiles[0];
      const next = typeof updater === 'function' ? updater(current) : updater;
      return {
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === current.id ? next : p)),
      };
    });
  };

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
    setTimeout(() => setToast(''), 2500);
  };

  const copyText = async (text, label) => {
    await navigator.clipboard.writeText(text);
    notify(`${label} copied.`);
  };

  const handleMintFromDump = async () => {
    if (!brainDump.trim()) return;
    setExtracting(true);
    try {
      const minted = apiKeyConfig.apiKey
        ? await smartExtractWithKey(brainDump, apiKeyConfig)
        : extractPassportFromDump(brainDump);
      setPassport({ ...minted, id: passport.id });
      notify(apiKeyConfig.apiKey ? 'Smart-extracted and saved locally!' : 'Built and saved locally!');
    } finally {
      setExtracting(false);
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseChatGptExport(text);
      const newProfile = { ...imported, id: `imp-${Date.now()}` };
      setVault((prev) => ({
        profiles: [newProfile, ...prev.profiles],
        activeId: newProfile.id,
      }));
      notify(`Imported "${newProfile.holder?.name}" locally!`);
    } catch (err) {
      notify(err.message || 'Could not parse that JSON file.');
    } finally {
      e.target.value = '';
    }
  };

  const createNewProfile = () => {
    const clone = JSON.parse(JSON.stringify(PRESET_PASSPORTS[0]));
    clone.id = `prof-${Date.now()}`;
    clone.holder.name = `Profile ${vault.profiles.length + 1}`;
    setVault((prev) => ({
      profiles: [...prev.profiles, clone],
      activeId: clone.id,
    }));
    notify('Created new saved profile.');
  };

  const deleteActiveProfile = () => {
    if (vault.profiles.length <= 1) return;
    setVault((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== prev.activeId);
      return { profiles: remaining, activeId: remaining[0].id };
    });
    notify('Profile removed.');
  };

  const openQrModal = async () => {
    const hash = encodePassportToHash(passport);
    window.history.replaceState(null, '', hash);
    const url = window.location.href;
    const dataUrl = await QRCode.toDataURL(url, {
      width: 240,
      margin: 2,
      color: { dark: '#090a12', light: '#f8fafc' },
    });
    setQrDataUrl(dataUrl);
    setShowQrModal(true);
  };

  const copyBookmarkLink = async () => {
    const hash = encodePassportToHash(passport);
    window.history.replaceState(null, '', hash);
    await navigator.clipboard.writeText(window.location.href);
    notify('Portable URL copied!');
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

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              <PassportCrest size={23} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', letterSpacing: '-0.01em' }}>
                AI Passport
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                Universal Portable Context · Zero Login
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {toast && (
              <span className="badge badge-emerald">
                <CheckCircle2 size={13} /> {toast}
              </span>
            )}
            <span className="badge badge-emerald" title="Auto-saved in this browser with no login">
              Saved Locally · Auto-Restores
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setShowKeyModal(true)}>
              <KeyRound size={13} color={apiKeyConfig.apiKey ? '#10b981' : '#8b95b3'} />
              {apiKeyConfig.apiKey ? 'Smart Key On' : 'Optional AI Key'}
            </button>
            <button type="button" className="btn btn-sm" onClick={openQrModal}>
              <QrCode size={14} /> Phone QR
            </button>
            <button type="button" className="btn btn-gold btn-sm" onClick={copyBookmarkLink}>
              <Link2 size={14} /> Portable URL
            </button>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Local Saved Profiles Bar (No Login Required) */}
        <div className="vault-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-dim)' }}>
              Saved Browser Profiles:
            </span>
            {vault.profiles.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`btn btn-sm ${p.id === passport.id ? 'btn-gold' : ''}`}
                onClick={() => setVault((prev) => ({ ...prev, activeId: p.id }))}
              >
                {p.holder?.name || 'Untitled'}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} /> Import ChatGPT Export
            </button>
            <button type="button" className="btn btn-sm" onClick={createNewProfile}>
              <Plus size={13} /> New Profile
            </button>
            {vault.profiles.length > 1 && (
              <button type="button" className="btn btn-sm" onClick={deleteActiveProfile}>
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>

        <section className="hero">
          <div className="hero-left">
            <div>
              <span className="badge badge-gold">ZERO ACCOUNT · CHROME EXTENSION + WEB STUDIO</span>
              <h1>
                Stop explaining yourself from scratch to <em>every new AI</em>.
              </h1>
              <p className="card-sub" style={{ fontSize: '0.96rem' }}>
                Paste 2–3 quick lines, import your ChatGPT export, or pick a starter. Your details
                save automatically in this browser—no login—and drop into ChatGPT, Claude, Gemini,
                OpenClaw, or Cursor in seconds.
              </p>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.8rem',
                  color: 'var(--gold)',
                  fontWeight: 600,
                  marginBottom: '0.4rem',
                }}
              >
                Quick Start — paste a few lines about yourself:
              </label>
              <textarea
                rows={2}
                placeholder='Example: "I am Rahul, building small web apps with React on a $0 budget. Keep answers short, skip the hype, and ask before guessing."'
                value={brainDump}
                onChange={(e) => setBrainDump(e.target.value)}
                style={{ marginBottom: '0.65rem' }}
              />
              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-gold"
                  onClick={handleMintFromDump}
                  disabled={extracting}
                >
                  <Sparkles size={15} /> {extracting ? 'Extracting...' : 'Build My Passport'}
                </button>
                {PRESET_PASSPORTS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setPassport({ ...JSON.parse(JSON.stringify(p)), id: passport.id });
                      notify(`Applied "${p.holder.name}" template.`);
                    }}
                  >
                    {p.holder.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Diplomatic Smart-Card */}
          <div className="passport-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-gold">AI PASSPORT · v1.0</span>
              <span style={{ color: 'var(--gold)' }}>
                <PassportCrest size={28} />
              </span>
            </div>

            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.1rem', lineHeight: 1.08 }}>
                {passport.holder?.name}
              </div>
              <div style={{ color: 'var(--text-dim)', fontSize: '0.93rem', marginTop: '0.22rem' }}>
                {passport.holder?.role}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                Style: “{passport.holder?.communication_style}”
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text-muted)',
                  marginBottom: '0.45rem',
                }}
              >
                SHARED ({activeMasks.length}) · KEPT PRIVATE ({hiddenMasks.length})
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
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
                  background: 'rgba(7, 8, 17, 0.58)',
                  border: '1px solid var(--border)',
                  borderRadius: '11px',
                  padding: '0.65rem 0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                  Drag to Bookmarks Bar to inject into any AI chat:
                </span>
                <a
                  href={bookmarkletHref}
                  className="btn btn-gold btn-sm"
                  style={{ textDecoration: 'none' }}
                  onClick={(e) => {
                    e.preventDefault();
                    copyText(bookmarkletHref, 'Bookmarklet');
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
              <div className="card-title-row">
                <div className="icon-chip">
                  <MaskShieldIcon size={17} />
                </div>
                <div>
                  <h2 className="card-title">1. Choose What Each AI Gets To See</h2>
                  <p className="card-sub">
                    Turn private sections off before exporting for work tools.
                  </p>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Name / Handle
                </label>
                <input
                  type="text"
                  value={passport.holder?.name || ''}
                  onChange={(e) =>
                    setPassport((p) => ({ ...p, holder: { ...p.holder, name: e.target.value } }))
                  }
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  What You Do
                </label>
                <input
                  type="text"
                  value={passport.holder?.role || ''}
                  onChange={(e) =>
                    setPassport((p) => ({ ...p, holder: { ...p.holder, role: e.target.value } }))
                  }
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.1rem' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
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
              const meta = MASK_LABELS[key] || { label: key, emoji: '' };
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card">
              <div className="card-head">
                <div className="card-title-row">
                  <div className="icon-chip">
                    <ExportDockIcon size={17} />
                  </div>
                  <div>
                    <h2 className="card-title">2. Drop Into Any AI Tool</h2>
                    <p className="card-sub">
                      Only your green Shared sections are included below.
                    </p>
                  </div>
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
                <div className="card-title-row">
                  <div className="icon-chip">
                    <PacketScanIcon size={17} />
                  </div>
                  <div>
                    <h3 className="card-title">3. Test What Actually Gets Sent</h3>
                    <p className="card-sub">
                      Pick a real task or type your own to inspect your filtered prompt.
                    </p>
                  </div>
                </div>
                <span className="badge badge-emerald">{livePacket.blockedLabels.length} Hidden</span>
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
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
                <div
                  className="badge badge-rose"
                  style={{ marginBottom: '0.65rem', borderRadius: '8px', padding: '0.4rem 0.7rem' }}
                >
                  Blocked from leaving: {livePacket.blockedLabels.join(', ')}
                </div>
              )}

              <pre className="code-box" style={{ maxHeight: '200px' }}>
                {livePacket.fullPayloadSent}
              </pre>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        AI Passport · Open `.passport` v1.0 · Saved locally in your browser with zero login.
      </footer>

      {/* Phone QR Modal */}
      {showQrModal && (
        <div className="modal-backdrop" onClick={() => setShowQrModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 className="card-title">Open on Your Phone</h3>
              <button type="button" className="btn btn-sm" onClick={() => setShowQrModal(false)}>
                <X size={14} />
              </button>
            </div>
            <p className="card-sub" style={{ marginBottom: '1rem' }}>
              Scan this QR code with your phone camera to open your exact Passport without logging in.
            </p>
            {qrDataUrl && (
              <img
                src={qrDataUrl}
                alt="AI Passport QR Code"
                style={{ borderRadius: '14px', border: '1px solid var(--border-gold)', marginBottom: '1rem' }}
              />
            )}
            <button type="button" className="btn btn-gold" style={{ width: '100%' }} onClick={copyBookmarkLink}>
              <Copy size={14} /> Copy Portable Link Too
            </button>
          </div>
        </div>
      )}

      {/* Optional BYOK Smart Key Modal */}
      {showKeyModal && (
        <div className="modal-backdrop" onClick={() => setShowKeyModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 className="card-title">Optional AI Key (Browser-Only)</h3>
              <button type="button" className="btn btn-sm" onClick={() => setShowKeyModal(false)}>
                <X size={14} />
              </button>
            </div>
            <p className="card-sub" style={{ marginBottom: '1rem' }}>
              Everything works offline for free. Adding your own key upgrades the Quick Start parser for messy text.
            </p>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                Provider
              </label>
              <select
                value={apiKeyConfig.provider}
                onChange={(e) => setApiKeyConfig({ ...apiKeyConfig, provider: e.target.value })}
              >
                <option value="gemini">Google Gemini (gemini-2.5-flash)</option>
                <option value="openai">OpenAI (gpt-4o-mini)</option>
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                API Key (Stored only in this browser)
              </label>
              <input
                type="password"
                placeholder="Paste key or leave blank for offline mode"
                value={apiKeyConfig.apiKey}
                onChange={(e) => setApiKeyConfig({ ...apiKeyConfig, apiKey: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                onClick={() => setApiKeyConfig({ provider: 'gemini', apiKey: '' })}
              >
                Clear
              </button>
              <button type="button" className="btn btn-gold" onClick={() => setShowKeyModal(false)}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
