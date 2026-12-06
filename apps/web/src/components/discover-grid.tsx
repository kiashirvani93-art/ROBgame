"use client";

import { useMemo, useState } from "react";
import { categories, games } from "@/lib/games";
import { GameCard } from "@/components/game-card";

export function DiscoverGrid() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [sort, setSort] = useState("featured");

  const visibleGames = useMemo(() => {
    const filtered = games.filter((game) => {
      const matchesQuery = `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query.toLowerCase());
      return matchesQuery && (category === "All" || game.category === category);
    });
    if (sort === "az") filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "za") filtered.sort((a, b) => b.title.localeCompare(a.title));
    if (sort === "featured") filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return filtered;
  }, [query, category, sort]);

  return (
    <>
      <div className="discover-tools">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search games..." aria-label="Search games" />
          <kbd>⌘ K</kbd>
        </label>
        <label className="sort-box">
          <span>Sort:</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort games">
            <option value="featured">Featured</option>
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
          </select>
        </label>
      </div>
      <div className="category-pills" aria-label="Filter by category">
        {categories.map((item) => (
          <button key={item} className={category === item ? "category-pill active" : "category-pill"} onClick={() => setCategory(item)} aria-pressed={category === item}>
            {item}
          </button>
        ))}
      </div>
      {visibleGames.length ? (
        <div className="game-grid">{visibleGames.map((game) => <GameCard key={game.slug} game={game} />)}</div>
      ) : (
        <div className="empty-state"><span>⌕</span><h2>No games found</h2><p>Try another search or choose a different category.</p></div>
      )}
      <p className="sample-note">You are viewing early ROBgame preview entries. Community games will appear here as publishing becomes available.</p>
    </>
  );
}
