import Link from "next/link";

export default function NotFound() {
  return <main className="page-shell placeholder-page"><span className="section-kicker">404 · LOST IN SPACE</span><h1>This world <span>doesn&apos;t exist.</span></h1><p>The page you are looking for may have moved or is not part of this preview.</p><Link href="/" className="button button-primary">Back to home ↗</Link></main>;
}
