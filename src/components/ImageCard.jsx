import { useEffect, useRef, useState } from 'react';
import { toFrenchLabel } from '../utils/translate.js';

export default function ImageCard({ src, onLoaded, tags = [], onOpen, favorite = false, onToggleFavorite, draggable = false, onDragStart, onDropOn }) {
  const imgRef = useRef(null);
  const cardRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  const updateGridSpan = () => {
    if (!cardRef.current) return;
    const grid = cardRef.current.parentElement;
    if (!grid) return;
    const styles = getComputedStyle(grid);
    const rowH = parseFloat(styles.getPropertyValue('grid-auto-rows')) || 10;
    const gap = parseFloat(styles.getPropertyValue('gap')) || 0;
    const height = cardRef.current.getBoundingClientRect().height;
    const rows = Math.ceil((height + gap) / (rowH + gap));
    cardRef.current.style.setProperty('--rows', rows);
  };

  const playEnterAnimation = () => {
    if (!cardRef.current) return;
    try {
      cardRef.current.animate(
        [
          { opacity: 0, transform: 'translateY(12px) scale(0.98)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
    } catch {}
  };

  useEffect(() => {
    if (imgRef.current && imgRef.current.complete) {
      setLoaded(true);
      updateGridSpan();
      playEnterAnimation();
      onLoaded?.(imgRef.current);
    }
    const onResize = () => updateGridSpan();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [src]);

  const handleLoad = () => {
    setLoaded(true);
    updateGridSpan();
    playEnterAnimation();
    if (imgRef.current) onLoaded?.(imgRef.current);
  };

  return (
    <article ref={cardRef} className={`card ${loaded ? 'is-loaded' : ''}`} draggable={draggable} onDragStart={onDragStart} onDragOver={(e) => e.preventDefault()} onDrop={onDropOn}>
      <button className="open" onClick={() => onOpen?.()} aria-label="Ouvrir l'image">👁️</button>
      <button className={`fav ${favorite ? 'is-on' : ''}`} onClick={() => onToggleFavorite?.()} aria-label="Favori">★</button>
      <img ref={imgRef} src={src} alt="Image" loading="lazy" crossOrigin="anonymous" data-src={src} onLoad={handleLoad} />
      <ul className="tags">
        {tags.map((t) => (
          <li key={t.className} title={`${(t.probability * 100).toFixed(1)}%`}>
            {toFrenchLabel(t.className)}
          </li>
        ))}
      </ul>
    </article>
  );
}


