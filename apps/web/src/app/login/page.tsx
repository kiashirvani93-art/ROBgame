import Link from "next/link";

export default function LoginPage() {
  return <main className="page-shell placeholder-page auth-placeholder"><span className="section-kicker">WELCOME BACK</span><h1>Log in to <span>ROBgame.</span></h1><p>Account access is coming in the next setup step. Supabase project credentials are required before sign-in can be enabled.</p><Link href="/signup" className="text-link">Need an account? Sign up ↗</Link></main>;
}
