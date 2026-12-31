"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { JourneyLink, useGlassNavigation } from "@/components/GlassNavigation";
import { ComposableMap, Geographies, Geography, ZoomableGroup, useMapContext, useZoomPanContext } from "react-simple-maps";
import world from "world-atlas/countries-110m.json";
import states from "@/data/maps/india-states-2019.json";

// Keep the cards in screen coordinates as the geography pans and zooms.
// Nearby destinations are moved apart, with leader lines to their actual pins.
function MapThumbnails({ places, selected, select }) {
  const { projection, width, height } = useMapContext();
  const { x, y, k } = useZoomPanContext();
  const w = 110, h = 66, gap = 7;
  const cards = [];
  const anchors = places.map(t => {
    const p = projection([Number(t.longitude), Number(t.latitude)]);
    return p ? { t, x: p[0]*k+x, y: p[1]*k+y } : null;
  }).filter(p => p && p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  for (const a of anchors) {
    let box;
    for (let ring=0; ring<12 && !box; ring++) {
      const offsets = ring === 0 ? [[-w/2,-h-12], [12,-h/2], [-w-12,-h/2], [-w/2,12]]
        : Array.from({length:8}, (_,i) => [Math.cos(i*Math.PI/4)*ring*(w+gap), Math.sin(i*Math.PI/4)*ring*(h+gap)]);
      for (const [dx,dy] of offsets) {
        const b = {x:clamp(a.x+dx,2,width-w-2), y:clamp(a.y+dy,2,height-h-2)};
        if (!cards.some(c => b.x < c.x+w+gap && b.x+w+gap > c.x && b.y < c.y+h+gap && b.y+h+gap > c.y)) {
          box=b; break;
        }
      }
    }
    if (box) cards.push({...box, anchor:a, t:a.t});
  }
  return <g transform={`translate(${-x/k} ${-y/k}) scale(${1/k})`}>
    {cards.map(c => <g key={c.t.id}>
      <line x1={c.anchor.x} y1={c.anchor.y} x2={c.x+w/2} y2={c.y+h/2} stroke="#38271f" strokeWidth="1.5" pointerEvents="none" />
      <circle cx={c.anchor.x} cy={c.anchor.y} r="4" fill="#6495ed" stroke="#38271f" pointerEvents="none" />
      <g transform={`translate(${c.x} ${c.y})`} role="button" tabIndex={0}
        aria-label={`Preview ${c.t.location}`} aria-pressed={selected === c.t.id} className="photo-pin"
        onMouseDown={e => e.stopPropagation()} onTouchStart={e => e.stopPropagation()}
        onClick={e => {e.stopPropagation(); select(c.t.id);}}
        onKeyDown={e => {if(e.key === "Enter" || e.key === " ") {e.preventDefault(); select(c.t.id);}}}>
        <rect width={w} height={h} rx="9" fill="#38271f" stroke={selected === c.t.id ? "#6495ed" : "#e4d3b6"} strokeWidth="2" />
        <image href={c.t.coverImage} x="4" y="4" width={w-8} height="41" preserveAspectRatio="xMidYMid slice" />
        <text x={w/2} y="58" fill="#fff4e3" fontSize="10" textAnchor="middle">{c.t.location.length > 17 ? c.t.location.slice(0,16)+"…" : c.t.location}</text>
      </g>
    </g>)}
  </g>;
}

export default function TravelMap({ trips }) {
  const openJourney = useGlassNavigation();
  const [selected, setSelected] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [center, setCenter] = useState([78.5,22]);
  const [mapReady, setMapReady] = useState(false);
  const canvas = useRef(null);
  useEffect(() => setMapReady(true), []);
  useEffect(() => {
    const el = canvas.current;
    if (mapReady && el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [mapReady]);
  const places = useMemo(() => trips.filter(t =>
    t.latitude != null && t.longitude != null &&
    Number.isFinite(Number(t.latitude)) && Number.isFinite(Number(t.longitude))
  ), [trips]);
  const active = places.find(t => t.id === selected);
  return (
    <section className="map-section glass-panel">
      <div className="map-heading">
        <div>
          <p className="eyebrow">Destination atlas</p>
          <h2>India photo map</h2>
          <p>Select a photo thumbnail on the map to preview its journey.</p>
        </div>
        <div className="map-controls">
          <button aria-label="Zoom out" onClick={() => setZoom(z => Math.max(1, z - 0.5))}>−</button>
          <button onClick={() => {setZoom(1); setCenter([78.5,22]);}}>Reset</button>
          <button aria-label="Zoom in" onClick={() => setZoom(z => Math.min(4, z + 0.5))}>+</button>
        </div>
      </div>
      <div className="map-canvas map-with-preview" ref={canvas}>
        {mapReady ? <ComposableMap projection="geoMercator" projectionConfig={{center:[78.5,22], scale:650}} width={900} height={600} style={{width:"100%",height:"auto",display:"block"}}>
          <ZoomableGroup center={center} zoom={zoom} minZoom={1} maxZoom={4} onMoveEnd={({zoom:z,coordinates}) => {setZoom(z);setCenter(coordinates);}}>
            <Geographies geography={world}>{({geographies}) => geographies.map(g =>
              <Geography key={g.rsmKey} geography={g} fill={g.properties.name === "India" ? "#d9c5a5" : "#56473e"} stroke="#796b5d" strokeWidth={0.6} />
            )}</Geographies>
            <Geographies geography={states}>{({geographies}) => geographies.map(g =>
              <Geography key={g.rsmKey} geography={g} fill="#e5d2b6" stroke="#927d69" strokeWidth={0.65} />
            )}</Geographies>
            <MapThumbnails places={places} selected={selected} select={setSelected} />
          </ZoomableGroup>
        </ComposableMap> : <div className="map-loading" aria-busy="true">Loading map…</div>}
      </div>
      {active && <div className="map-preview glass-panel">
        <img src={active.coverImage} alt="" />
        <div><p className="eyebrow">Destination preview</p><h3>{active.title}</h3>
          <JourneyLink className="glass-pill" href={`/trips/${active.id}`}>Open journey ↗</JourneyLink>
        </div>
        <button className="close-preview" aria-label="Close preview" onClick={() => setSelected(null)}>×</button>
      </div>}
    </section>
  );
}
