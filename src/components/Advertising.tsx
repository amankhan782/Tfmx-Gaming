'use client';

import Script from 'next/script';
import {useEffect, useRef, useState} from 'react';

type Placement = 'leaderboard' | 'gallery' | 'rail';
type Format = '728x90' | '468x60' | '320x50' | '300x250' | '160x300' | '160x600';

function chooseFormat(placement: Placement, available: number): Format | null {
  if (placement === 'rail') {
    if (available < 160 || !window.matchMedia('(min-width: 1100px)').matches) return null;
    return window.matchMedia('(min-width: 1440px)').matches ? '160x600' : '160x300';
  }
  if (placement === 'gallery') return available >= 300 ? '300x250' : null;
  if (available >= 728) return '728x90';
  if (available >= 468) return '468x60';
  return available >= 320 ? '320x50' : null;
}

// Keep each parser-inserted provider tag in its own document. Each script
// expects its own window.atOptions, and may write directly into the document.
export function Banner({placement}: {placement: Placement}) {
  const slot = useRef<HTMLElement>(null);
  const [format, setFormat] = useState<Format | null>(null);
  const [failed, setFailed] = useState<Format | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    const update = () => setFormat(chooseFormat(placement, el.clientWidth));
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [placement]);
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (frame.current && e.source === frame.current.contentWindow && e.data === 'tfmx-banner-error') {
        setFailed(format);
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [format]);
  const size = format?.split('x').map(Number);
  return (
    <aside ref={slot} className={'sponsor-slot sponsor-' + placement} aria-label="Advertisement">
      {format && size && failed !== format && (
        <div className="sponsor-unit">
          <span className="sponsor-label">Advertisement</span>
          <iframe ref={frame} key={format} title={'Advertisement ' + format}
            width={size[0]} height={size[1]} src={'/ads/' + format + '.html'}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
            loading={placement === 'leaderboard' ? 'eager' : 'lazy'} />
        </div>
      )}
    </aside>
  );
}

export function NativeBanner() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <aside className="sponsor-native" aria-label="Sponsored content">
      <span className="sponsor-label">Sponsored content</span>
      <div id="container-8e1731093cc1374ec9159d8102cfb25f" />
      <Script id="tfmx-native" strategy="afterInteractive" async data-cfasync="false"
        {...{fetchpriority: 'high'}} onError={() => setFailed(true)}
        src="https://bellnewyork.org/21/8e1731093cc1374ec9159d8102cfb25f" />
    </aside>
  );
}

export function PageAdScripts() {
  return <>
    <Script id="tfmx-unit-1" strategy="afterInteractive" data-cfasync="false"
      src="https://accountut.com/1/cc3a8d8a8c46b55e59de7385701053f5" />
    <Script id="tfmx-unit-14" strategy="afterInteractive" data-cfasync="false"
      src="https://bellnewyork.org/14/9f23a45f4ffd17a9b4bb6954d8ac6918" />
  </>;
}

export function SponsoredLink() {
  return <a className="sponsor-link" href="https://ardance.org/4/64cea718b2b90ecaeaa95c4263eccb4d"
    target="_blank" rel="sponsored noopener noreferrer">Sponsored link ↗</a>;
}
