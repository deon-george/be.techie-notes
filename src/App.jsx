import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Github, Linkedin, ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronRight, CircleHelp, ExternalLink, File, FileText, Folder, GraduationCap, Layers3, Menu, RefreshCw, Search, ShieldCheck, Sparkles, X } from 'lucide-react';
import { api, isConfigured } from './api';
import InstallPrompt from './InstallPrompt';

const BTECH_DRIVE_URL = 'https://drive.google.com/drive/folders/1wls3_9Y_tgoV9Twq8bsiIo3wkrxkcoQ6?usp=drive_link';
const COLLECTIONS = [
  { key:'CS & CY', short:'S1–S2', name:'B.Tech CS, CY', info:'First year · Semesters 1, 2', folder:'CS&CY_FIRST_YR_NOTES' },
  { key:'CS', short:'CS', name:'B.Tech CS 2019 Scheme', info:'Computer Science · S3–S8', folder:'B.TECH_CS_2019_SCHEME' },
  { key:'CY', short:'CY', name:'B.Tech CY 2019 Scheme', info:'Cyber Security · S3–S8', folder:'B.TECH_CY_2019_SCHEME' }
];
const GATE_FOLDER_ID = '1G1SsIoRpA3C1Z4hc7auk78OlvImJtkT1';
const GATE_DRIVE_URL = `https://drive.google.com/drive/folders/${GATE_FOLDER_ID}?usp=drive_link`;
const GATE_COLLECTION = {
  key: 'GATE CS',
  name: 'GATE CS',
  root: {
    id: GATE_FOLDER_ID,
    name: 'GATE-CSE Study Materials',
    url: GATE_DRIVE_URL
  }
};
const normalizeName = name => name.toUpperCase().replace(/[^A-Z0-9]/g, '');
const btechRootId = (import.meta.env.VITE_DRIVE_ROOT_URL || BTECH_DRIVE_URL).match(/folders\/([\w-]+)/)?.[1];
const emptyItems = [];

const formatBytes = bytes => {
  if (!Number.isFinite(+bytes) || +bytes <= 0) return '';
  if (+bytes < 1024 * 1024) return `${Math.round(+bytes/1024)} KB`;
  return `${(+bytes/(1024*1024)).toFixed(1)} MB`;
};
const isPdf = item => item.mimeType === 'application/pdf' || /\.pdf$/i.test(item.name || '');
const captionDurationMs = 4000;
const captions = [
  { lang: 'en', lines: ['Everything you need.', 'One place to learn.'] },
  { lang: 'ml', lines: ['നിങ്ങൾക്ക് വേണ്ട എല്ലാ നോട്ടുകളും', 'ഒറ്റ കൂടക്കിഴിൽ.'] }
].map(caption => {
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(caption.lang, { granularity: 'grapheme' }) : null;
  return { ...caption, units: caption.lines.map(line => segmenter
    ? Array.from(segmenter.segment(line), part => part.segment)
    : Array.from(line.matchAll(/\S+\s*/gu), match => match[0])) };
});

function HeroHeadline() {
  const [frame, setFrame] = useState({ index: 0, count: 1 });
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    function start() {
      clearTimeout(timer);
      const started = performance.now();
      function tick() {
        const elapsed = performance.now() - started;
        const index = Math.floor(elapsed / captionDurationMs) % captions.length;
        const phase = elapsed % captionDurationMs;
        const length = captions[index].units.flat().length;
        const count = motion.matches ? length : Math.min(length, 1 + Math.floor(phase * length / 850));
        setFrame({ index, count });
        timer = setTimeout(tick, count === length ? captionDurationMs - phase : 850 / length);
      }
      tick();
    }
    start();
    motion.addEventListener('change', start);
    return () => { clearTimeout(timer); motion.removeEventListener('change', start); };
  }, []);
  const caption = captions[frame.index];
  const [first, second] = caption.units;
  return <h1 className="typed-heading" aria-label={captions[0].lines.join(' ')}>
    {captions.map(({lang, lines}) => <span key={lang} lang={lang} className="heading-space" aria-hidden="true">{lines[0]}<br/>{lines[1]}</span>)}
    <span lang={caption.lang} className="heading-ink" aria-hidden="true">
      {first.slice(0, frame.count).join('')}<br/>
      <span className="headline-accent">{second.slice(0, Math.max(0, frame.count - first.length)).join('')}</span>
    </span>
  </h1>;
}

function CollectionCard({ collection, index, disabled, missing, onSelect }) {
  return <button className="semester-card" onClick={() => onSelect(collection)} disabled={disabled}>
    <div className="card-top">
      {index && <span className="card-index">{index}</span>}
      <span className="card-arrow" aria-hidden="true"><ArrowRight size={19}/></span>
    </div>
    <div className="card-number">{collection.short || <GraduationCap size="1em" aria-hidden="true"/>}</div>
    <div className="card-bottom"><div><strong>{collection.name}</strong>{collection.info && <span>{collection.info}</span>}</div><span className="card-accent"/></div>
    {missing && <span className="missing-tag">Folder not found</span>}
  </button>;
}

function useDriveListing(folderId, rootId, path) {
  const [refreshId, setRefreshId] = useState(0);
  const [result, setResult] = useState(null);
  const request = useMemo(() => folderId == null ? null : { folderId, rootId, path }, [folderId, rootId, path, refreshId]);

  useEffect(() => {
    if (!request) return;
    let cancelled = false;
    api('list', request).then(({ items }) => {
      if (!cancelled) setResult({ request, items });
    }).catch(error => {
      if (!cancelled) setResult({ request, error: error.message });
    });
    return () => { cancelled = true; };
  }, [request]);

  const currentResult = result?.request === request ? result : null;
  return {
    items: currentResult?.items || emptyItems,
    error: currentResult?.error || '',
    loading: Boolean(request && !currentResult),
    refresh: () => setRefreshId(id => id + 1)
  };
}

function DriveRefresh({ label, loading, onClick, compact = false }) {
  return <button type="button" className={compact ? 'refresh-button' : 'refresh-link'} onClick={onClick}
    disabled={loading || !isConfigured} aria-busy={loading} aria-label={label} title={compact ? label : undefined}>
    <RefreshCw size={compact ? 18 : 15} className={loading ? 'spin' : undefined} aria-hidden="true"/>
    {!compact && label}
  </button>;
}

function App() {
  const [chosen, setChosen] = useState(null);
  const [trail, setTrail] = useState([]);
  const [gateRequested, setGateRequested] = useState(false);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const driveDropdown = useRef(null);

  useEffect(() => {
    const dropdown = driveDropdown.current;
    function closeOnOutsideClick(event) {
      if (dropdown.open && !dropdown.contains(event.target)) dropdown.open = false;
    }

    document.addEventListener('click', closeOnOutsideClick, true);
    return () => document.removeEventListener('click', closeOnOutsideClick, true);
  }, []);

  const collectionRoot = chosen?.root;
  const current = trail[trail.length-1];
  const atGateRoot = Boolean(collectionRoot && current?.id === collectionRoot.id);
  const btech = useDriveListing(isConfigured ? btechRootId ?? '' : null);
  const gate = useDriveListing(gateRequested || collectionRoot ? GATE_FOLDER_ID : null, GATE_FOLDER_ID);
  const path = trail.slice(collectionRoot ? 1 : 0).map(folder => folder.id).join('/');
  const folder = useDriveListing(atGateRoot ? null : current?.id, collectionRoot?.id, path);
  const activeListing = current ? (atGateRoot ? gate : folder) : btech;
  const semesters = useMemo(() => Object.fromEntries(COLLECTIONS.map(group => [
    group.key, btech.items.filter(item => item.type === 'folder' &&
      normalizeName(item.name) === normalizeName(group.folder))
  ])), [btech.items]);

  const refreshGate = () => { setGateRequested(true); gate.refresh(); };
  const goHome = () => { setChosen(null); setTrail([]); setSearch(''); setPreview(null); setMenuOpen(false); };
  const selectCollection = (collection) => {
    setChosen(collection); setSearch(''); setPreview(null);
    const options = collection.root ? [collection.root] : (semesters[collection.key] || []);
    setTrail(options.length === 1 ? [options[0]] : []);
    window.scrollTo({top:0,behavior:'smooth'});
  };
  const enterFolder = (folder) => { setTrail(prev => [...prev, folder]); setSearch(''); window.scrollTo({top:0,behavior:'smooth'}); };
  const back = () => { if (trail.length > 1) setTrail(x => x.slice(0,-1)); else if (chosen && (semesters[chosen.key] || []).length > 1) setTrail([]); else goHome(); setSearch(''); };
  const options = chosen ? (semesters[chosen.key] || []) : [];
  const items = current ? activeListing.items : emptyItems;
  const filteredItems = useMemo(() => items.filter(item => item.name.toLowerCase().includes(search.trim().toLowerCase())), [items, search]);
  const folders = filteredItems.filter(item => item.type === 'folder');
  const files = filteredItems.filter(item => item.type === 'file');
  const matches = options.filter(item => `${item.name} ${item.path || ''}`.toLowerCase().includes(search.trim().toLowerCase()));

  return <div className="site">
    <header className="topbar"><div className="container nav-inner">
      <button className="brand" onClick={goHome} aria-label="Be.Techie Notes homepage">
        <img className="site-logo" src="/brand/logo.png" alt=""/>
        <span className="site-wordmark"><img src="/brand/wordmark.png" alt="Be.Techie Notes"/></span>
      </button>
      <nav id="primary-navigation" className={menuOpen ? 'navlinks open' : 'navlinks'}>
        <button onClick={goHome} className={!chosen ? 'active' : ''}>Home</button>
        <details className="drive-links" ref={driveDropdown}>
          <summary>Google Drive <ChevronDown size={14} aria-hidden="true"/></summary>
          <div className="drive-link-options">
            <a href={BTECH_DRIVE_URL} target="_blank" rel="noreferrer">B.Tech Notes <ExternalLink size={13} aria-hidden="true"/></a>
            <a href={GATE_DRIVE_URL} target="_blank" rel="noreferrer">GATE Study Materials <ExternalLink size={13} aria-hidden="true"/></a>
          </div>
        </details>
        <span className="github-link">2019 Scheme <span className="tiny-orange">✦</span></span>
      </nav>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen} aria-controls="primary-navigation">{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
    </div></header>

    <main>
      {!chosen ? <>
        <section className="hero container">
          <div className="eyebrow"><span className="status-dot"/> YOUR STUDY SPACE, SIMPLIFIED <span className="eyebrow-line"/></div>
          <HeroHeadline/>
          <p className="hero-copy">Choose your course and semester to find notes for each subject.</p>
          <div className="hero-actions"><a className="primary-btn" href="#semesters">Explore courses <ArrowRight size={17}/></a></div>
          <div className="hero-meta"><span><GraduationCap size={16}/> B.Tech · 2019 Scheme</span><span className="meta-divider"/><span><ShieldCheck size={15}/> Computer Science & Cyber Security</span></div>
          <div className="hero-decoration" aria-hidden="true"><span>19</span><small>SCHEME</small></div>
        </section>
        <section id="semesters" className="semester-section"><div className="container">
          <div className="section-heading"><div><div className="section-overline">YOUR LEARNING PATH</div><h2>Choose your <em>course.</em></h2><p>Browse shared first-year notes or select your branch for semesters 3–8.</p></div><div className="section-badge"><Layers3 size={16}/> 3 COLLECTIONS</div></div>
          {!isConfigured && <div className="notice"><CircleHelp size={20}/><div><strong>Connect Google Drive to load your notes</strong><p>README.md explains how to deploy Apps Script and set <code>VITE_APPS_SCRIPT_URL</code> to connect your notes collection.</p></div></div>}
          {btech.error && <div className="notice error"><CircleHelp size={19}/><div><strong>Couldn't load B.Tech Drive folders</strong><p>{btech.error}</p></div><button className="plain-btn" onClick={btech.refresh}>Retry</button></div>}
          <div className="semester-grid">{COLLECTIONS.map((collection, i) => <CollectionCard
            key={collection.key} collection={collection} index={`${String(i+1).padStart(2,'0')} / 03`}
            onSelect={selectCollection} disabled={btech.loading || !!btech.error}
            missing={isConfigured && !btech.error && !btech.loading && semesters[collection.key].length === 0}
          />)}</div>
          <div className="section-footer"><span><Sparkles size={16}/> Find subject notes in each semester.</span><DriveRefresh label="Refresh B.Tech Drive" loading={btech.loading} onClick={btech.refresh}/></div>
        </div></section>
        <section className="semester-section gate-section" aria-labelledby="gate-heading"><div className="container">
          <div className="section-heading"><h2 id="gate-heading">GATE <em>Study Material</em></h2></div>
          {gate.error && <div className="notice error"><CircleHelp size={19}/><div><strong>Couldn't load GATE Drive folders</strong><p>{gate.error}</p></div></div>}
          <div className="semester-grid"><CollectionCard collection={GATE_COLLECTION} onSelect={selectCollection}/></div>
          <div className="section-footer"><DriveRefresh label="Refresh GATE Drive" loading={gate.loading} onClick={refreshGate}/></div>
        </div></section>
      </> : <section className="explorer-section container">
        <div className="breadcrumbs">
          <button onClick={goHome}>Home</button><ChevronRight size={15}/>
          <button className={collectionRoot && trail.length === 1 ? 'current-crumb' : undefined} onClick={() => { setTrail(collectionRoot ? [collectionRoot] : []); setSearch(''); }}>{chosen.key}</button>
          {trail.map((part, index) => (index > 0 || !collectionRoot) && <React.Fragment key={`${part.id}-${index}`}>
            <ChevronRight size={15}/><button className={index === trail.length-1 ? 'current-crumb' : undefined} onClick={() => { setTrail(old => old.slice(0, index+1)); setSearch(''); }}>{part.name}</button>
          </React.Fragment>)}
        </div>
        <button className="back-link" onClick={back}><ArrowLeft size={17}/> Back</button>
        <div className="explorer-title"><div><div className="section-overline">{collectionRoot ? chosen.key : 'B.TECH / 2019 SCHEME'}</div><h1>{current ? current.name : chosen.name}<span className="period">.</span></h1><p>{current ? 'Browse folders and notes from Google Drive.' : 'Choose a course folder to see subjects and study materials.'}</p></div><span className="explorer-symbol">{current ? <Folder size={27}/> : <BookOpen size={27}/>}</span></div>
        <div className="explorer-toolbar"><div className="search-wrap"><Search size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={current ? 'Search in this folder…' : 'Search course folders…'} aria-label="Search folders or files"/>{search && <button onClick={()=>setSearch('')} aria-label="Clear search"><X size={16}/></button>}</div><DriveRefresh compact label={current ? 'Refresh this folder' : 'Refresh B.Tech Drive'} loading={activeListing.loading} onClick={activeListing.refresh}/></div>
        {activeListing.loading ? <div className="loading-state"><RefreshCw size={21} className="spin"/> Loading Drive contents…</div>
        : !current ? <div className="item-area"><div className="content-title"><h2>Available course folders</h2><span>{matches.length} folders</span></div>{matches.length ? <div className="folder-grid">{matches.map(folder=><button key={folder.id} className="folder-tile" onClick={()=>enterFolder(folder)}><div className="folder-tile-icon"><Folder size={23}/></div><div className="tile-details"><strong>{folder.name}</strong><small>{folder.path || 'Google Drive folder'}</small></div><ArrowRight className="tile-right" size={19}/></button>)}</div> : <Empty text={activeListing.error || 'No matching course folders found. Refresh Drive or check the folder hierarchy.'}/>}</div>
        : <div className="item-area">{activeListing.error && <div className="notice error"><CircleHelp size={19}/><div><strong>Folder could not load</strong><p>{activeListing.error === 'This folder is outside the configured Drive root.'
            ? 'The notes service could not verify this folder’s location. Open it in Google Drive to view the notes you have access to.'
            : activeListing.error}</p>{current.url && <a href={current.url} target="_blank" rel="noreferrer">Open folder in Google Drive <ExternalLink size={14}/></a>}</div>{isConfigured && <button className="plain-btn" onClick={activeListing.refresh}>Retry</button>}</div>}
            {folders.length>0 && <><div className="content-title"><h2>Folders <span className="title-count">{folders.length}</span></h2>{!collectionRoot && <span>EXPLORE SUBJECTS</span>}</div><div className="folder-grid">{folders.map(folder=><button className="folder-tile" key={folder.id} onClick={()=>enterFolder(folder)}><div className="folder-tile-icon"><Folder size={23}/></div><div className="tile-details"><strong>{folder.name}</strong><small>Open folder</small></div><ArrowRight className="tile-right" size={19}/></button>)}</div></>}
            {files.length>0 && <><div className="content-title files-heading"><h2>Study materials <span className="title-count">{files.length}</span></h2><span>NOTES & RESOURCES</span></div><div className="files-list">{files.map(file=><div key={file.id} className="file-row"><span className="file-icon">{isPdf(file) ? <FileText size={21}/> : <File size={21}/>}</span><div className="file-info"><strong title={file.name}>{file.name}</strong><span>{isPdf(file) ? 'PDF document' : 'Study resource'}{file.size ? ` · ${formatBytes(file.size)}` : ''}</span></div><div className="file-actions">{isPdf(file) && <button onClick={()=>setPreview(file)}>Preview</button>}<a href={file.url} target="_blank" rel="noreferrer" title="Open in Drive"><ExternalLink size={18}/></a>{file.downloadUrl && <a href={file.downloadUrl} target="_blank" rel="noreferrer" title="Download"><ArrowDownToLine size={18}/></a>}</div></div>)}</div></>}
            {!activeListing.error && !folders.length && !files.length && <Empty text={search ? 'No matching items in this folder.' : 'This folder is empty, or you do not have permission to view its contents.'}/>}
        </div>}
      </section>}
    </main>
    <footer className="footer"><div className="container footer-inner"><span className="footer-brand">Be.Techie Notes</span>
      <div className="developer-credit"><div><small>Meet the Developer</small><strong>Deon George</strong></div>
        <a href="https://github.com/deon-george" target="_blank" rel="noreferrer" aria-label="Deon George on GitHub"><Github size={20}/></a>
        <a href="https://www.linkedin.com/in/deon-george-vadakkel/" target="_blank" rel="noreferrer" aria-label="Deon George on LinkedIn"><Linkedin size={20}/></a>
      </div><span>© {new Date().getFullYear()}</span><a href={GATE_DRIVE_URL} target="_blank" rel="noreferrer">Powered by Google Drive <ExternalLink size={13}/></a></div></footer>
    <InstallPrompt/>
    {preview && <div className="modal" role="dialog" aria-modal="true" aria-label={`${preview.name} preview`} onMouseDown={e=>{if(e.target===e.currentTarget)setPreview(null);}}><div className="modal-dialog"><div className="modal-head"><span><FileText size={18}/> {preview.name}</span><button onClick={()=>setPreview(null)} aria-label="Close preview"><X size={22}/></button></div><iframe src={`https://drive.google.com/file/d/${encodeURIComponent(preview.id)}/preview`} title={preview.name}/><div className="modal-foot"><span>Preview requires permission to access this file.</span><a href={preview.url} target="_blank" rel="noreferrer">Open in Drive <ExternalLink size={15}/></a></div></div></div>}
  </div>;
}
function Empty({text}) { return <div className="empty-state"><Folder size={29}/><strong>Nothing here yet</strong><p>{text}</p></div>; }
export default App;
