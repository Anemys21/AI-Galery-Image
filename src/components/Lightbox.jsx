import { useEffect, useRef } from 'react';

export default function Lightbox({ src, onClose }) {
  const imgRef = useRef(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    let scale = 1;
    const onWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.1 : -0.1;
      scale = Math.max(0.5, Math.min(4, scale + delta));
      el.style.transform = `scale(${scale})`;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [src]);

  const doDownload = () => {
    const a = document.createElement('a');
    a.href = src; a.download = 'image'; a.target = '_blank';
    document.body.appendChild(a); a.click(); a.remove();
  };

  const doCopyLink = async () => {
    try { await navigator.clipboard.writeText(src); } catch {}
  };

  return (
    <div className="lightbox" ref={wrapperRef} onClick={(e) => { if (e.target === wrapperRef.current) onClose?.(); }}>
      <div className="lightbox-toolbar">
        <button onClick={doCopyLink}>Copier le lien</button>
        <button onClick={doDownload}>Télécharger</button>
        <button onClick={onClose}>Fermer</button>
      </div>
      <img ref={imgRef} src={src} alt="aperçu" />
    </div>
  );
}


