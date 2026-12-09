import Link from "next/link";
import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  return (
    <article className="game-card">
      <Link href={`/games/${game.slug}`} className={`game-art art-${game.accent}`} aria-label={`View ${game.title}`}>
        <span className="art-orbit orbit-one" />
        <span className="art-orbit orbit-two" />
        <span className="art-cube cube-back" />
        <span className="art-cube cube-main">{game.icon}</span>
        <span className="art-cube cube-front" />
        <span className="art-label">ROB<span>GAME</span> ORIGINAL</span>
        <span className="art-arrow">↗</span>
      </Link>
      <div className="game-card-info">
        <div>
          <h3><Link href={`/games/${game.slug}`}>{game.title}</Link></h3>
          <p>{game.category} <span>·</span> by {game.creator}</p>
        </div>
        <span className={game.status === "preview" ? "status status-preview" : "status"}>{game.status === "preview" ? "Preview" : "Soon"}</span>
      </div>
      <p className="game-description">{game.description}</p>
    </article>
  );
}
