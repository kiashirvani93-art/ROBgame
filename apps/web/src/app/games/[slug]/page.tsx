import Link from "next/link";
import { notFound } from "next/navigation";
import { games } from "@/lib/games";

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = games.find((item) => item.slug === slug);
  if (!game) notFound();

  return (
    <main className="page-shell game-detail-page">
      <Link href="/discover" className="back-link">← Back to discover</Link>
      <div className={`detail-art art-${game.accent}`}><span className="detail-glyph">{game.icon}</span><span className="art-label">ROB<span>GAME</span> ORIGINAL</span></div>
      <div className="detail-copy">
        <span className="section-kicker">{game.category.toUpperCase()} · EARLY PREVIEW</span>
        <h1>{game.title}</h1>
        <p>{game.description}</p>
        <div className="detail-meta"><span>Created by <b>{game.creator}</b></span><span className="status">{game.status === "preview" ? "Preview build" : "Coming soon"}</span></div>
        <div className="detail-actions"><button className="button button-primary button-large" disabled>{game.status === "preview" ? "Playable build coming soon" : "Coming soon"}</button><span className="muted-copy">Game sessions are not available in this preview yet.</span></div>
      </div>
    </main>
  );
}
