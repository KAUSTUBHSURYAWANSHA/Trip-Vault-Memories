import { JourneyLink } from "@/components/GlassNavigation";

export default function TripCard({ trip }) {
  return (
    <JourneyLink className="album-card glass-panel" href={`/trips/${trip.id}`}>
      <img src={trip.coverImage} alt="" loading="lazy" />
      <div className="album-info">
        <p className="eyebrow">{trip.category || "Album"}</p>
        <h3>{trip.title}</h3>
        <p>{trip.location} · {trip.gallery.length} photos</p>
        <span className="glass-pill">Open album ↗</span>
      </div>
    </JourneyLink>
  );
}
