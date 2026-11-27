import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

const DISMISSED_UNTIL = 'be-techie-install-dismissed-until';
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000;

function wasDismissed() {
  try {
    return Number(localStorage.getItem(DISMISSED_UNTIL)) > Date.now();
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [recommendation, setRecommendation] = useState(null);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone || wasDismissed()) return;

    const recommendInstall = event => {
      event.preventDefault();
      if (!wasDismissed()) setRecommendation({ kind: 'native', event });
    };
    const hide = () => setRecommendation(null);
    window.addEventListener('beforeinstallprompt', recommendInstall);
    window.addEventListener('appinstalled', hide);

    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isAppleMobile) setRecommendation({ kind: 'ios' });

    return () => {
      window.removeEventListener('beforeinstallprompt', recommendInstall);
      window.removeEventListener('appinstalled', hide);
    };
  }, []);

  function dismiss() {
    setRecommendation(null);
    try {
      localStorage.setItem(DISMISSED_UNTIL, String(Date.now() + DISMISS_DURATION));
    } catch {
      // The recommendation can still be dismissed for this page visit.
    }
  }

  async function install() {
    setInstalling(true);
    try {
      const { outcome } = await recommendation.event.prompt();
      if (outcome === 'accepted') setRecommendation(null);
      else dismiss();
    } catch {
      setRecommendation(current => current ? { kind: 'menu' } : null);
    } finally {
      setInstalling(false);
    }
  }

  if (!recommendation) return null;

  return <aside className="install-prompt" aria-labelledby="install-title">
    <div className="install-prompt-header">
      <Download size={21} aria-hidden="true"/>
      <h2 id="install-title">Install Be.Techie Notes</h2>
    </div>
    {recommendation.kind === 'ios' && <p>In Safari, choose Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.</p>}
    {recommendation.kind === 'menu' && <p>Look for an install option in your browser’s menu.</p>}
    <div className="install-prompt-actions">
      <button type="button" className="secondary-btn" onClick={dismiss} disabled={installing}>Not now</button>
      {recommendation.kind === 'native' && <button type="button" className="primary-btn" onClick={install} disabled={installing}>Install</button>}
    </div>
  </aside>;
}
