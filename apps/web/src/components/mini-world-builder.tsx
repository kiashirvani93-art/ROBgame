"use client";

import { useState } from "react";

const palette = [
  { name: "Violet", color: "#9b68ff" },
  { name: "Blue", color: "#42a5ff" },
  { name: "Cyan", color: "#4bd8d0" },
  { name: "Pink", color: "#f078c9" },
  { name: "Gold", color: "#f3b64f" },
  { name: "Stone", color: "#9295aa" },
];

const emptyWorld = () => Array.from({ length: 64 }, () => "");

export function MiniWorldBuilder() {
  const [blocks, setBlocks] = useState<string[]>(emptyWorld);
  const [selected, setSelected] = useState(palette[0].color);
  const [tool, setTool] = useState<"build" | "erase">("build");
  const placed = blocks.filter(Boolean).length;

  function paint(index: number) {
    setBlocks((current) => current.map((block, i) => i === index ? (tool === "erase" ? "" : selected) : block));
  }

  return (
    <section className="studio-panel" aria-label="Mini world builder">
      <div className="studio-toolbar">
        <div><span className="section-kicker">YOUR FIRST WORLD</span><h2>Block <span>builder</span></h2></div>
        <span className="studio-count">{placed} / 64 blocks</span>
      </div>
      <p className="studio-help">Choose a color, then tap a tile to place a block. This small editor runs entirely in your browser; your world is a temporary preview.</p>
      <div className="studio-workspace">
        <div className="studio-board" role="group" aria-label="8 by 8 building grid">
          {blocks.map((color, index) => (
            <button
              key={index}
              type="button"
              className={color ? "studio-cell is-filled" : "studio-cell"}
              style={color ? { "--block-color": color } as React.CSSProperties : undefined}
              onClick={() => paint(index)}
              aria-label={color ? `Tile ${index + 1}, painted` : `Tile ${index + 1}, empty`}
            />
          ))}
        </div>
        <div className="studio-controls">
          <span className="studio-label">BLOCK PALETTE</span>
          <div className="studio-palette">
            {palette.map((item) => (
              <button key={item.name} type="button" className={selected === item.color ? "palette-swatch selected" : "palette-swatch"} style={{ "--swatch": item.color } as React.CSSProperties} onClick={() => { setSelected(item.color); setTool("build"); }} aria-label={item.name} aria-pressed={selected === item.color} />
            ))}
          </div>
          <span className="studio-label">TOOLS</span>
          <div className="studio-tool-row">
            <button type="button" className={tool === "build" ? "studio-tool active" : "studio-tool"} onClick={() => setTool("build")}>✚ Build</button>
            <button type="button" className={tool === "erase" ? "studio-tool active" : "studio-tool"} onClick={() => setTool("erase")}>⌫ Erase</button>
          </div>
          <button type="button" className="button button-outline studio-reset" onClick={() => setBlocks(emptyWorld())}>Reset world</button>
          <p className="studio-note">Preview only · Not published or shared</p>
        </div>
      </div>
    </section>
  );
}
