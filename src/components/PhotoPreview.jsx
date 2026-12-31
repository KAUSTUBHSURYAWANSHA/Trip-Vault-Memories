"use client";

import { useRef } from "react";

export default function PhotoPreview({ src, alt, className = "", children }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  return <>
    <button ref={trigger} type="button" className={className} aria-label={`Open photo: ${alt}`}
      onClick={() => dialog.current?.showModal()}>{children || <img src={src} alt="" loading="lazy" />}</button>
    <dialog ref={dialog} className="media-viewer" aria-label="Photo viewer"
      onClose={() => trigger.current?.focus()}
      onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className="viewer-content">
        <button className="viewer-close" aria-label="Close viewer" onClick={() => dialog.current?.close()} autoFocus>×</button>
        <img src={src} alt={alt} />
      </div>
    </dialog>
  </>;
}
