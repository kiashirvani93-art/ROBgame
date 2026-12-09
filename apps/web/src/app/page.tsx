import Link from "next/link";
import { GameCard } from "@/components/game-card";
import { games } from "@/lib/games";

export default function HomePage() {
  return (
    <main>
      <section className="hero-section page-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> THE NEXT LEVEL STARTS HERE</div>
          <h1>Play beyond<br />the <span>ordinary.</span></h1>
          <p className="hero-description">Discover amazing worlds, meet new players, and bring your own game ideas to life. Your next adventure is one click away.</p>
          <div className="hero-actions">
            <Link href="/discover" className="button button-primary button-large">Explore games <span>↗</span></Link>
            <Link href="/create" className="button button-outline button-large"><span className="play-icon">▶</span> Create a game</Link>
          </div>
          <div className="hero-footnote"><span className="avatar-stack"><i>R</i><i>G</i><i>+</i></span><span>A universe of games is taking shape.</span></div>
        </div>
        <div className="hero-visual" aria-label="Abstract neon block world illustration">
          <div className="visual-glow" />
          <div className="visual-grid" />
          <div className="floating-cube cube-large"><span>R</span></div>
          <div className="floating-cube cube-small cube-a" />
          <div className="floating-cube cube-small cube-b" />
          <div className="floating-cube cube-small cube-c" />
          <div className="visual-ring ring-a" />
          <div className="visual-ring ring-b" />
          <div className="visual-caption"><span>01 / EXPLORE</span><b>BUILD YOUR WORLD</b></div>
          <div className="visual-cross cross-a">✳</div><div className="visual-cross cross-b">✦</div>
        </div>
        <div className="hero-side-label">CREATE · PLAY · REPEAT</div>
      </section>

      <section className="stats-strip page-shell" aria-label="Platform status">
        <div><strong>01</strong><span>One universe</span></div>
        <div><strong>∞</strong><span>Ideas to explore</span></div>
        <div><strong>YOU</strong><span>Part of what comes next</span></div>
      </section>

      <section className="content-section page-shell" id="categories">
        <div className="section-heading">
          <div><span className="section-kicker">PICK YOUR NEXT ADVENTURE</span><h2>Worlds worth <span>exploring.</span></h2></div>
          <Link href="/discover" className="text-link">View all games <span>↗</span></Link>
        </div>
        <div className="game-grid home-game-grid">
          {games.slice(0, 3).map((game) => <GameCard key={game.slug} game={game} />)}
        </div>
      </section>

      <section className="creator-banner page-shell">
        <div className="creator-symbol">✳</div>
        <div><span className="section-kicker">GOT AN IDEA?</span><h2>Don&apos;t just play worlds.<br /><span>Create one.</span></h2><p>ROBgame Studio is on the way. Start imagining what you&apos;ll build.</p></div>
        <Link href="/create" className="button button-primary button-large">Meet the studio <span>↗</span></Link>
        <div className="banner-decoration">RG</div>
      </section>
      <footer className="site-footer page-shell"><Link className="brand" href="/"><span className="brand-mark">R</span><span>ROB<span className="brand-accent">GAME</span></span></Link><p>Made for curious minds and bold ideas.</p><span>© 2026 ROBgame</span></footer>
    </main>
  );
}
