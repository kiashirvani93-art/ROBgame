import { DiscoverGrid } from "@/components/discover-grid";

export default function DiscoverPage() {
  return (
    <main className="page-shell inner-page">
      <div className="page-intro">
        <span className="section-kicker">FIND YOUR NEXT OBSESSION</span>
        <h1>Explore <span>games.</span></h1>
        <p>Browse early ROBgame worlds and find something new to try.</p>
      </div>
      <DiscoverGrid />
    </main>
  );
}
