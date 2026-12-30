/* ============ Impostazioni > Assistente: guida, chiave, modello, consumo, altri dispositivi ============ */
const AI_LINKS = ['https://platform.claude.com/', 'https://platform.claude.com/spending/spend-limits', 'https://platform.claude.com/keys/api-keys'];
function AssistantScreen({ st, sync, onBack, onSetting, onVault, onAsk, toast }) {
  const [key, setKey] = useState(aiKey);
  const [val, setVal] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  const [pass, setPass] = useState('');
  const [vbusy, setVbusy] = useState(false);
  const [verr, setVerr] = useState(null);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  const use = aiUsage(), kind = aiKind(st), vault = st.vault || null;
  const nReq = (use.fast ? use.fast.n : 0) + (use.smart ? use.smart.n : 0);
  const cost = aiCost(use).toFixed(2).replace('.', LANG === 'en' ? '.' : ',');
  const save = async () => {
    const k = val.trim();
    if (busy) return;
    if (!/^sk-ant-/.test(k)) { setErr(t('aiKeyShape')); return; }
    setBusy(true); setErr(null);
    try {
      const ai = await loadAI();
      await ai.test({ apiKey: k, model: AI_MODELS.fast.id });
      if (!alive.current) return;
      setAiKey(k); setKey(k); setVal(''); toast(t('aiSaved'));
    } catch (e) { if (alive.current) setErr(aiErrText(e)); }
    if (alive.current) setBusy(false);
  };
  const remove = () => onAsk({ q: t('aiKeyRmQ'), txt: t('aiKeyRmTxt'), ok: t('del'), danger: true, onOk: () => { setAiKey(null); setKey(''); toast(t('aiKeyGone')); } });
  const seal = async () => {
    if (vbusy) return;
    if (pass.length < 8) { setVerr(t('vaultShort')); return; }
    setVbusy(true); setVerr(null);
    try { const v = await vaultSeal(key, pass); if (!alive.current) return; onVault(v); setPass(''); toast(t('vaultDone')); }
    catch (e) { if (alive.current) setVerr(t('vaultNo')); }
    if (alive.current) setVbusy(false);
  };
  const unlock = async () => {
    if (vbusy || !vault) return;
    setVbusy(true); setVerr(null);
    try { const k = await vaultOpen(vault, pass); if (!alive.current) return; setAiKey(k); setKey(k); setPass(''); toast(t('aiSaved')); }
    catch (e) { if (alive.current) setVerr(t('vaultBad')); }
    if (alive.current) setVbusy(false);
  };
  const step = (n, a, b, url) => (
    <div className="li ai-li"><span className="ai-n">{n}</span><span className="li-t col"><span>{t(a)}</span><small>{t(b)}</small></span>
      {url && <a className="lnk sm" href={url} target="_blank" rel="noopener noreferrer">{t('aiOpen')}<UIcon n="ext" size={14} /></a>}</div>
  );
  return (
    <Screen title={t('sAi')} onBack={onBack}>
      <p className="muted intro">{t('aiIntro')}</p>
      <SGroup icon="ai" title={t('aiState')}>
        <div className="li"><span className="si"><Icon name="chiave" size={18} /></span><span className="li-t col"><span className="b ai-state">{key ? t('aiActive') : t('aiInactive')}</span>{key && <small>{'sk-ant-...' + key.slice(-4)}</small>}</span>{key && <span className="tag on">{AI_MODELS[kind].name}</span>}</div>
        {key && <div className="li"><SIcon n="info" /><span className="li-t col"><span>{t('aiUse')}</span><small>{t('aiUseTxt', { n: nReq, c: cost })}. {t('aiUseNote')}</small></span></div>}
      </SGroup>
      {!key && vault && (
        <SGroup icon="cloud" title={t('vaultFound')}>
          <label className="li"><span className="si"><Icon name="lucchetto" size={18} /></span><span className="li-t col"><span>{t('vaultPass')}</span><small>{t('vaultFoundTxt')}</small></span>
            <input className="li-in" type="password" autoComplete="off" value={pass} aria-label={t('vaultPass')} onChange={(e) => { setPass(e.target.value); setVerr(null); }} onKeyDown={(e) => { if (e.key === 'Enter') unlock(); }} /></label>
          {verr && <p className="ai-err" role="alert">{verr}</p>}
          <div className="pad-b"><button className="btn pri wide" disabled={vbusy || !pass} onClick={unlock}>{t('vaultOpen')}</button></div>
        </SGroup>
      )}
      {!key && (
        <SGroup icon="help" title={t('aiGuide')}>
          {step(1, 'aiS1', 'aiS1t', AI_LINKS[0])}
          {step(2, 'aiS2', 'aiS2t', AI_LINKS[1])}
          {step(3, 'aiS3', 'aiS3t', AI_LINKS[2])}
          {step(4, 'aiS4', 'aiS4t')}
          <label className="li"><span className="si"><Icon name="chiave" size={18} /></span><span className="li-t">{t('aiKeyL')}</span>
            <input className="li-in wide" type="password" autoComplete="off" spellCheck="false" value={val} placeholder={t('aiKeyPh')} aria-label={t('aiKeyL')} onChange={(e) => { setVal(e.target.value); setErr(null); }} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></label>
          {err && <p className="ai-err" role="alert">{err}</p>}
          <div className="pad-b"><button className="btn pri wide ai-save" disabled={busy || !val.trim()} aria-busy={busy} onClick={save}>{busy ? t('aiTesting') : t('aiTest')}</button></div>
        </SGroup>
      )}
      <SGroup icon="ai" title={t('aiModelL')}>
        {[['fast', 'aiFast', 'aiFastTxt'], ['smart', 'aiSmart', 'aiSmartTxt']].map(([v, a, b]) => (
          <button key={v} className="li" role="radio" aria-checked={kind === v} onClick={() => onSetting({ aiModel: v })}><span className={'rad' + (kind === v ? ' on' : '')} /><span className="li-t col"><span className="b">{t(a)}</span><small>{t(b)}</small></span></button>
        ))}
      </SGroup>
      {key && (
        <SGroup icon="cloud" title={t('vaultT')}>
          {vault
            ? <div className="li"><span className="si"><Icon name="lucchetto" size={18} /></span><span className="li-t col"><span>{t('vaultOn')}</span><small>{sync && sync.linked ? new Date(vault.t || Date.now()).toLocaleDateString(LANG === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'short', year: 'numeric' }) : t('vaultNoSync')}</small></span><button className="lnk sm" onClick={() => onVault(null)}>{t('vaultOff')}</button></div>
            : (
              <>
                <label className="li"><span className="si"><Icon name="lucchetto" size={18} /></span><span className="li-t col"><span>{t('vaultPass')}</span><small>{t('vaultTxt')}{sync && sync.linked ? '' : ' ' + t('vaultNoSync')}</small></span>
                  <input className="li-in" type="password" autoComplete="new-password" value={pass} placeholder={t('vaultPassPh')} aria-label={t('vaultPass')} onChange={(e) => { setPass(e.target.value); setVerr(null); }} /></label>
                {verr && <p className="ai-err" role="alert">{verr}</p>}
                <div className="pad-b"><button className="btn wide" disabled={vbusy || !pass || !vaultOk()} onClick={seal}>{t('vaultSeal')}</button></div>
              </>
            )}
        </SGroup>
      )}
      <SGroup icon="info" title={t('aiPriv')}>
        <p className="ai-p">{t('aiPrivTxt')}</p>
        <p className="ai-p">{t('aiKeyWhere')}</p>
        {key && <button className="li danger-li" onClick={remove}><SIcon n="trash" /><span className="li-t">{t('aiKeyRm')}</span></button>}
      </SGroup>
    </Screen>
  );
}
