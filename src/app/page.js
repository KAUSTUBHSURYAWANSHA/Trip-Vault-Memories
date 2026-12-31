import tripsData from "@/data/trips.json";
import TripCard from "@/components/TripCard";
import TravelMap from "@/components/TravelMap";

export default function Home() {
  const trips = [...tripsData.trips].sort((a,b) => a.serialNo - b.serialNo);
  const photos = trips.reduce((n,t) => n + (t.gallery?.length || 0), 0);
  return (
    <main className="journal-shell">
      <nav className="glass-nav glass-panel" aria-label="Main navigation">
        <a className="brand" href="/">Trip Vault <span>●</span></a>
        <div className="nav-links">
          <a href="#map">Map</a>
          <a href="#trips">Albums</a>
          <a href="#about">About</a>
        </div>
      </nav>
      <header className="journal-heading">
        <p className="eyebrow">Personal travel diary</p>
        <h1>Trip Vault</h1>
        <p className="intro">Explore your travel memories by destination. Select a map pin to open a journey.</p>
        <div className="stat-row">
          <span className="glass-pill">{trips.length} journeys</span>
          <span className="glass-pill">{photos} album photos</span>
        </div>
      </header>
      <div id="map"><TravelMap trips={trips} /></div>
      <section id="trips" className="albums-section">
        <p className="eyebrow">The collection</p>
        <h2>All journeys</h2>
        <div className="album-grid">
          {trips.map(trip => <TripCard key={trip.id} trip={trip} />)}
        </div>
      </section>
      <footer id="about" className="glass-panel journal-footer">
        <p>Trip Vault · A collection of travel memories</p>
        <a href="/">Back to top ↑</a>
      </footer>
    </main>
  );
}
