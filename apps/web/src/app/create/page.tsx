import Link from "next/link";

export default function CreatePage() {
  return (
    <main className="page-shell placeholder-page">
      <span className="section-kicker">ROBgame STUDIO</span>
      <h1>Your ideas.<br /><span>Your universe.</span></h1>
      <p>The creator studio is part of the next development phase. We are laying the foundations for a block-based world builder.</p>
      <Link href="/discover" className="button button-primary button-large">Explore preview games <span>↗</span></Link>
    </main>
  );
}
