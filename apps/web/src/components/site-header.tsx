"use client";

import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" href="/" aria-label="ROBgame home">
          <span className="brand-mark">R</span>
          <span>ROB<span className="brand-accent">GAME</span></span>
        </Link>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">
          <span /><span /><span />
        </button>
        <nav className={menuOpen ? "nav-links nav-open" : "nav-links"} aria-label="Main navigation">
          <Link href="/discover" onClick={() => setMenuOpen(false)}>Discover</Link>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <Link href="/create" onClick={() => setMenuOpen(false)}>Create</Link>
        </nav>
        <div className="nav-actions">
          <Link className="button button-quiet" href="/login">Guest mode</Link>
          <Link className="button button-primary nav-signup" href="/discover">Explore <span>↗</span></Link>
        </div>
      </div>
    </header>
  );
}
