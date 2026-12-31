"use client";

import { useEffect, useRef, useState } from "react";

export default function MediaGallery({ gallery, location, tripId }) {
  const [active, setActive] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const photos = gallery.map((entry, index) => typeof entry === "string"
    ? { image: entry, caption: `Photo ${index + 1}`, location } : entry);
  const item = active == null ? null : photos[active];

  useEffect(() => {
    const el = dialog.current;
    if (active != null && !el.open) el.showModal();
    if (active == null && el.open) el.close();
    if (active == null) opener.current?.focus();
  }, [active]);

  function close() { setActive(null); }
  function step(direction) {
    setActive(i => i == null ? null : (i + direction + photos.length) % photos.length);
  }
  return (
    <>
      <div className="media-gallery-grid">
        {photos.map((photo, index) => (
          <button key={`${tripId}-${photo.id ?? photo.image}-${index}`} className="media-tile"
            onClick={e => { opener.current = e.currentTarget; setActive(index); }}
            aria-label={`Open ${photo.video ? "video" : "photo"}: ${photo.caption || index + 1}`}>
            {photo.video
              ? <video src={photo.image} preload="metadata" muted playsInline />
              : <img src={photo.image} alt="" loading="lazy" />}
            {photo.video && <span className="video-indicator" aria-hidden="true">▶</span>}
            <span className="media-caption">{photo.caption || `Photo ${index + 1}`}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="media-viewer" aria-label="Photo and video viewer"
        onCancel={e => {e.preventDefault(); close();}}
        onClose={close}
        onClick={e => {if (e.target === e.currentTarget) close();}}
        onKeyDown={e => {
          if (e.key === "ArrowLeft") {e.preventDefault(); step(-1);}
          if (e.key === "ArrowRight") {e.preventDefault(); step(1);}
        }}>
        {item && <div className="viewer-content">
          <button className="viewer-close" onClick={close} aria-label="Close viewer" autoFocus>×</button>
          {item.video
            ? <video key={item.image} src={item.image} controls autoPlay playsInline />
            : <img src={item.image} alt={item.caption || location} />}
          <div className="viewer-toolbar">
            <button onClick={() => step(-1)} aria-label="Previous photo">‹</button>
            <span>{item.caption || location} · {active + 1}/{photos.length}</span>
            <button onClick={() => step(1)} aria-label="Next photo">›</button>
          </div>
        </div>}
      </dialog>
    </>
  );
}
