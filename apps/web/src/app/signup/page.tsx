import Link from "next/link";

export default function SignupPage() {
  return <main className="page-shell placeholder-page auth-placeholder"><span className="section-kicker">JOIN THE UNIVERSE</span><h1>Make room for <span>adventure.</span></h1><p>Registration will be enabled after the ROBgame Supabase project is connected. No account data is collected in this preview.</p><Link href="/login" className="text-link">Already have an account? Log in ↗</Link></main>;
}
