import { useEffect, useMemo, useRef, useState } from 'react'
import './index.css'
import './App.css'
import ImageCard from './components/ImageCard.jsx'
import Lightbox from './components/Lightbox.jsx'
import { useSmartTags } from './hooks/useSmartTags.js'
import { getDominantColorFromImage, colorDistance } from './utils/color.js'
import { generateImageFromPrompt } from './services/generation.js'

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200',
  'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=1200',
  'https://images.unsplash.com/photo-1495567720989-cebdbdd97913?w=1200',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=1200',
  'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=1200',
  'https://images.unsplash.com/photo-1520975682031-c0cc1cfd8b88?w=1200',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1200',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200',
  'https://images.unsplash.com/photo-1528909514045-2fa4ac7a08ba?w=1200',
]

export default function App() {
  const { isReady, classify } = useSmartTags()
  const [images, setImages] = useState([...SAMPLE_IMAGES])
  const [tagsBySrc, setTagsBySrc] = useState({})
  const [colorBySrc, setColorBySrc] = useState({})
  const [favorites, setFavorites] = useState(new Set())
  const [query, setQuery] = useState('')
  const [colorQuery, setColorQuery] = useState('#888888')
  const [useColorFilter, setUseColorFilter] = useState(false)
  const [paused, setPaused] = useState(false)
  const [urlToAdd, setUrlToAdd] = useState('')
  const [prompt, setPrompt] = useState('')
  const objectUrlsRef = useRef([])
  const [groupByTheme, setGroupByTheme] = useState(false)
  const [lightboxSrc, setLightboxSrc] = useState(null)
  const [generating, setGenerating] = useState(false)
  const dragSrcRef = useRef(null)

  const tagSuggestions = useMemo(() => {
    const counts = new Map()
    Object.values(tagsBySrc).forEach(list => {
      (list || []).forEach(t => {
        counts.set(t.className, (counts.get(t.className) || 0) + 1)
      })
    })
    let arr = Array.from(counts.entries()).map(([name, count]) => ({ name, count }))
    if (query.trim()) {
      const q = query.toLowerCase()
      arr = arr.filter(s => s.name.toLowerCase().includes(q))
    }
    return arr.sort((a,b) => b.count - a.count).slice(0, 6)
  }, [tagsBySrc, query])

  const handleLoaded = async (imgEl, src) => {
    if (!isReady || paused) return
    const preds = await classify(imgEl, 4)
    setTagsBySrc(prev => ({ ...prev, [src]: preds }))
    const hex = getDominantColorFromImage(imgEl)
    setColorBySrc(prev => ({ ...prev, [src]: hex }))
  }

  const addImagesFromFiles = (files) => {
    const next = []
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue
      const objUrl = URL.createObjectURL(file)
      objectUrlsRef.current.push(objUrl)
      next.push(objUrl)
    }
    if (next.length) setImages((prev) => [...next, ...prev])
  }

  const handleFileInput = (e) => {
    addImagesFromFiles(e.target.files || [])
    e.target.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault()
    addImagesFromFiles(e.dataTransfer.files || [])
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleAddUrl = () => {
    const url = urlToAdd.trim()
    if (!url) return
    setImages((prev) => [url, ...prev])
    setUrlToAdd('')
  }

  const handleGenerate = async () => {
    const p = prompt.trim()
    if (!p) return
    try {
      setGenerating(true)
      const finalUrl = await generateImageFromPrompt(p)
      setImages((prev) => [finalUrl, ...prev])
    } finally {
      setGenerating(false)
    }
  }

  const handleCardDragStart = (src) => { dragSrcRef.current = src }
  const handleCardDropOn = (targetSrc) => {
    const source = dragSrcRef.current
    dragSrcRef.current = null
    if (!source || source === targetSrc) return
    setImages(prev => {
      const arr = [...prev]
      const from = arr.indexOf(source)
      const to = arr.indexOf(targetSrc)
      if (from === -1 || to === -1) return prev
      arr.splice(to, 0, arr.splice(from, 1)[0])
      return arr
    })
  }

  const filtered = useMemo(() => {
    let arr = images
    const q = query.toLowerCase()
    if (q) {
      arr = arr.filter(src => (tagsBySrc[src] || []).some(t => t.className.toLowerCase().includes(q)))
    }
    if (useColorFilter) {
      arr = arr.filter(src => {
        const c = colorBySrc[src];
        if (!c) return false;
        return colorDistance(c, colorQuery) < 80; // seuil
      })
    }
    if (groupByTheme) {
      arr = [...arr].sort((a, b) => {
        const ta = (tagsBySrc[a]?.[0]?.className || '').localeCompare(tagsBySrc[b]?.[0]?.className || '')
        if (ta !== 0) return ta
        return a.localeCompare(b)
      })
    }
    return arr
  }, [images, tagsBySrc, query, colorBySrc, colorQuery, useColorFilter, groupByTheme])

  useEffect(() => {
    // Trigger re-classification if we unpause
    if (!paused) {
      document.querySelectorAll('img[data-src]').forEach((img) => {
        if (img.complete) img.dispatchEvent(new Event('load'))
      })
    }
  }, [paused])

  return (
    <main className="page">
      <aside className="sidebar">
        <h2>Filtres & Organisation</h2>
        <div className="group">
          <label className="groupby">
            <input type="checkbox" checked={groupByTheme} onChange={(e) => setGroupByTheme(e.target.checked)} /> Grouper par thème
          </label>
          <label className="colorfilter">
            <input type="checkbox" checked={useColorFilter} onChange={(e) => setUseColorFilter(e.target.checked)} /> Couleur dominante
            <input type="color" value={colorQuery} onChange={(e) => setColorQuery(e.target.value)} />
          </label>
        </div>
      </aside>
      <div>
      <header className="header">
        <h1>AI Image Gallery</h1>
        <div className="actions">
          <div className="uploader" onDrop={handleDrop} onDragOver={handleDragOver}>
            <input id="file-input" type="file" accept="image/*" multiple onChange={handleFileInput} />
            <label htmlFor="file-input" className="button-like">Ajouter images</label>
            <div className="dropzone" aria-hidden>Glissez-déposez ici</div>
          </div>
          <div className="urladd">
            <input
              type="url"
              placeholder="Coller une URL d'image"
              value={urlToAdd}
              onChange={(e) => setUrlToAdd(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddUrl() }}
            />
            <button onClick={handleAddUrl}>Ajouter URL</button>
          </div>
          <div className="filters">
            <input
              type="search"
              placeholder="Recherche par tag"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {tagSuggestions.length > 0 && (
              <ul className="suggestions" role="listbox">
                {tagSuggestions.map(s => (
                  <li key={s.name} role="option" onClick={() => setQuery(s.name)}>
                    {s.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <input
            type="text"
            placeholder="Prompt pour générer (démo)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button onClick={() => setPaused(p => !p)}>{paused ? 'Reprendre' : 'Pause tags'}</button>
          <button onClick={handleGenerate}>Générer (démo)</button>
        </div>
        <p className="hint">Galerie avec tags intelligents (MobileNet) et maçonnerie CSS Grid animée.</p>
      </header>

      <section className="masonry" aria-live="polite">
        {filtered.map((src) => (
          <ImageCard
            key={src}
            src={src}
            tags={tagsBySrc[src] || []}
            onLoaded={(el) => handleLoaded(el, src)}
            onOpen={() => setLightboxSrc(src)}
            favorite={favorites.has(src)}
            onToggleFavorite={() => setFavorites(prev => {
              const next = new Set(prev)
              if (next.has(src)) next.delete(src); else next.add(src)
              return next
            })}
            draggable
            onDragStart={() => handleCardDragStart(src)}
            onDropOn={() => handleCardDropOn(src)}
          />
        ))}
      </section>
      {lightboxSrc && <Lightbox src={lightboxSrc} onClose={() => setLightboxSrc(null)} />}
      {generating && (
        <div className="generating" aria-live="polite" aria-busy="true">
          <div className="spinner">
            <div className="ring"></div>
            <div className="particles"></div>
            <span>Génération en cours…</span>
          </div>
        </div>
      )}
      </div>
    </main>
  )
}
