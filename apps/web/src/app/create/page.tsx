import { MiniWorldBuilder } from "@/components/mini-world-builder";

export default function CreatePage() {
  return (
    <main className="page-shell studio-page">
      <div className="studio-intro">
        <span className="section-kicker">ROBgame STUDIO · BROWSER EDITION</span>
        <h1>Your ideas.<br /><span>Your universe.</span></h1>
        <p>Start building a tiny block world. Pick colors, place blocks, and experiment right here — no account, download, database, or server needed.</p>
      </div>
      <MiniWorldBuilder />
    </main>
  );
}
