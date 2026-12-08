import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="page-shell placeholder-page auth-placeholder">
      <span className="section-kicker">OPEN TO EVERYONE</span>
      <h1>Jump into <span>ROBgame.</span></h1>
      <p>No registration is needed for this static version. Open the discovery page and browse the worlds available in this preview.</p>
      <Link href="/discover" className="button button-primary button-large">Discover games ↗</Link>
    </main>
  );
}
