import React, { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

export default function InstallPrompt() {
  const [recommendation, setRecommendation] = useState(null);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;

    const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setRecommendation({ kind: isAppleMobile ? 'ios' : 'menu' });

    const recommendInstall = event => {
      event.preventDefault();
      setRecommendation(current => current ? { kind: 'native', event } : null);
    };
    const hide = () => setRecommendation(null);
    window.addEventListener('beforeinstallprompt', recommendInstall);
    window.addEventListener('appinstalled', hide);

    return () => {
      window.removeEventListener('beforeinstallprompt', recommendInstall);
      window.removeEventListener('appinstalled', hide);
    };
  }, []);

  function dismiss() {
    setRecommendation(null);
  }

  async function install() {
    setInstalling(true);
    try {
      await recommendation.event.prompt();
      dismiss();
    } catch {
      setRecommendation(current => current?.event === recommendation.event ? { kind: 'menu' } : current);
    } finally {
      setInstalling(false);
    }
  }

  if (!recommendation) return null;

  return <aside className="install-prompt" aria-labelledby="install-title">
    <div className="install-prompt-header">
      <Download size={21} aria-hidden="true"/>
      <h2 id="install-title">Install Be.Techie Notes</h2>
      <button type="button" className="install-prompt-close" onClick={dismiss} aria-label="Close install prompt">
        <X size={20} aria-hidden="true"/>
      </button>
    </div>
    {recommendation.kind === 'ios' && <p>In Safari, choose Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.</p>}
    {recommendation.kind === 'menu' && <p>Look for Install app or Add to Home Screen in your browser’s menu.</p>}
    <div className="install-prompt-actions">
      <button type="button" className="secondary-btn" onClick={dismiss} disabled={installing}>Not now</button>
      {recommendation.kind === 'native' && <button type="button" className="primary-btn" onClick={install} disabled={installing}>Install</button>}
    </div>
  </aside>;
}
