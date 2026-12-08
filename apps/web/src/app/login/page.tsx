import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="page-shell placeholder-page auth-placeholder">
      <span className="section-kicker">GUEST EXPERIENCE</span>
      <h1>Welcome to <span>ROBgame.</span></h1>
      <p>ROBgame is currently a public, account-free experience. You can explore the game catalog without signing in. No account information is collected.</p>
      <Link href="/discover" className="button button-primary button-large">Explore games ↗</Link>
    </main>
  );
}
