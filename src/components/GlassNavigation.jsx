"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";

const Navigation = createContext(null);
export function useGlassNavigation() { return useContext(Navigation); }
// Fixed triangles keep the effect identical across renders.
const shards = [
  [[0,0],[50,0],[38,37]], [[50,0],[100,0],[63,36]],
  [[0,0],[38,37],[0,48]], [[50,0],[63,36],[38,37]],
  [[100,0],[100,47],[63,36]], [[0,48],[38,37],[25,70]],
  [[38,37],[63,36],[48,60]], [[63,36],[100,47],[74,72]],
  [[38,37],[48,60],[25,70]], [[48,60],[63,36],[74,72]],
  [[0,48],[25,70],[0,100]], [[25,70],[48,60],[44,100]],
  [[48,60],[74,72],[44,100]], [[74,72],[100,47],[100,100]],
  [[0,100],[25,70],[44,100]], [[44,100],[74,72],[100,100]],
];

export function GlassNavigation({ children }) {
  const router = useRouter();
  const [origin, setOrigin] = useState(null);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  function open(href, point) {
    if (origin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push(href);
      return;
    }
    setOrigin(point || { x:50, y:50 });
    timers.current.push(setTimeout(() => router.push(href), 360));
    timers.current.push(setTimeout(() => setOrigin(null), 850));
  }
  return (
    <Navigation.Provider value={open}>
      {children}
      {origin && <div className="shatter-screen" aria-hidden="true">
        {shards.map((points, i) => {
          const x = points.reduce((s,p) => s+p[0],0)/3;
          const y = points.reduce((s,p) => s+p[1],0)/3;
          const polygon = points.map(([a,b]) => `${a}% ${b}%`).join(",");
          return <span key={i} className="glass-shard" style={{
            clipPath:`polygon(${polygon})`,
            "--dx":`${(x-origin.x)*1.4}vw`,
            "--dy":`${(y-origin.y)*1.4}vh`,
            "--turn":`${i % 2 ? 18 : -18}deg`,
          }} />;
        })}
      </div>}
    </Navigation.Provider>
  );
}

export function JourneyLink({ href, children, className }) {
  const open = useContext(Navigation);
  const point = useRef(null);
  return <Link href={href} className={className}
    onClick={e => {
      point.current = e.detail ? {x:e.clientX / window.innerWidth * 100, y:e.clientY / window.innerHeight * 100} : null;
    }}
    onNavigate={e => {
      if (!open) return;
      e.preventDefault();
      open(href, point.current);
    }}>{children}</Link>;
}
