import Link from "next/link";
import { notFound } from "next/navigation";
import { GamePlayer } from "@/components/game-player";
import { EggHeist3D } from "@/components/egg-heist-3d";
import { games } from "@/lib/games";

export function generateStaticParams() {
  return games.map((game) => ({ slug: game.slug }));
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = games.find((item) => item.slug === slug);
  if (!game) notFound();

  const eggHeist = game.slug === "steal-an-egg";
  const playable = eggHeist || (game.status === "preview" && (game.slug === "neon-obby" || game.slug === "block-racers"));

  return (
    <main className="page-shell game-detail-page">
      <Link href="/discover" className="back-link">← Back to discover</Link>
      <div className={`detail-art art-${game.accent}`}><span className="detail-glyph">{game.icon}</span><span className="art-label">ROB<span>GAME</span> ORIGINAL</span></div>
      <div className="detail-copy">
        <span className="section-kicker">{game.category.toUpperCase()} · {playable ? "PLAYABLE BROWSER GAME" : "EARLY PREVIEW"}</span>
        <h1>{eggHeist ? "Steal an Egg" : game.title}</h1>
        <p>{eggHeist ? "Explore a 3D block-built base, collect eggs, and avoid the giant guardian." : game.description}</p>
        <div className="detail-meta"><span>Created by <b>{eggHeist ? "ROBgame Team" : game.creator}</b></span><span className="status">{playable ? "Playable now" : "Coming soon"}</span></div>
      </div>
      {eggHeist ? <EggHeist3D /> : playable ? (
        <GamePlayer slug={game.slug} title={game.title} />
      ) : (
        <div className="game-coming-soon"><span className="section-kicker">IN DEVELOPMENT</span><h2>This game is coming soon.</h2><p>This preview entry is not playable yet. Try one of the playable games for now.</p><Link href="/discover" className="button button-primary">Browse playable games</Link></div>
      )}
    </main>
  );
}
