"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Mode = "obby" | "racer";
type Phase = "ready" | "playing" | "paused" | "over" | "won";
type Player = { x: number; y: number; vy: number; grounded: boolean };
type Obstacle = { x: number; y: number; w: number; h: number };

const WIDTH = 960;
const HEIGHT = 540;
const FLOOR = 455;

export function GamePlayer({ slug, title }: { slug: string; title: string }) {
  const mode: Mode = slug === "block-racers" ? "racer" : "obby";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef<Record<string, boolean>>({});
  const phaseRef = useRef<Phase>("ready");
  const player = useRef<Player>({ x: 90, y: FLOOR - 48, vy: 0, grounded: true });
  const obstacles = useRef<Obstacle[]>([]);
  const camera = useRef(0);
  const score = useRef(0);
  const speed = useRef(5);
  const lastTime = useRef(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [displayScore, setDisplayScore] = useState(0);

  const setGamePhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const reset = useCallback(() => {
    player.current = { x: 90, y: FLOOR - 48, vy: 0, grounded: true };
    camera.current = 0;
    score.current = 0;
    speed.current = 5;
    obstacles.current = mode === "obby"
      ? [
          { x: 390, y: FLOOR - 38, w: 38, h: 38 },
          { x: 650, y: FLOOR - 66, w: 62, h: 20 },
          { x: 930, y: FLOOR - 52, w: 44, h: 52 },
          { x: 1200, y: FLOOR - 38, w: 38, h: 38 },
          { x: 1480, y: FLOOR - 78, w: 75, h: 20 },
          { x: 1780, y: FLOOR - 48, w: 48, h: 48 },
          { x: 2080, y: FLOOR - 38, w: 38, h: 38 },
          { x: 2380, y: FLOOR - 64, w: 70, h: 20 },
        ]
      : [];
    setDisplayScore(0);
    setGamePhase("ready");
  }, [mode, setGamePhase]);

  const start = useCallback(() => {
    if (phaseRef.current === "over" || phaseRef.current === "won") reset();
    setGamePhase("playing");
  }, [reset, setGamePhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) event.preventDefault();
      keys.current[key] = true;
      if ((key === " " || key === "arrowup" || key === "w") && mode === "obby" && phaseRef.current === "playing") {
        if (player.current.grounded) {
          player.current.vy = -15;
          player.current.grounded = false;
        }
      }
      if (key === "p" && phaseRef.current === "playing") setGamePhase("paused");
      else if (key === "p" && phaseRef.current === "paused") setGamePhase("playing");
      if (key === "enter" && phaseRef.current !== "playing") start();
    };
    const onKeyUp = (event: KeyboardEvent) => { keys.current[event.key.toLowerCase()] = false; };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let frame = 0;
    const draw = (time: number) => {
      const dt = Math.min((time - (lastTime.current || time)) / 16.67, 2);
      lastTime.current = time;
      ctx.clearRect(0, 0, WIDTH, HEIGHT);

      const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
      gradient.addColorStop(0, "#11122d");
      gradient.addColorStop(1, "#080a18");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      for (let i = 0; i < 24; i++) {
        const x = ((i * 173 - (mode === "obby" ? camera.current * .25 : 0)) % (WIDTH + 100) + WIDTH + 100) % (WIDTH + 100);
        const y = 35 + (i * 67) % 280;
        ctx.fillStyle = i % 3 === 0 ? "#9d76ff55" : "#55baff33";
        ctx.fillRect(x, y, 3, 3);
      }

      if (mode === "obby") {
        if (phaseRef.current === "playing") {
          player.current.vy += .72 * dt;
          player.current.y += player.current.vy * dt;
          if (player.current.y >= FLOOR - 48) {
            player.current.y = FLOOR - 48;
            player.current.vy = 0;
            player.current.grounded = true;
          }
          camera.current += 4.5 * dt;
          score.current = Math.floor(camera.current / 10);
          if (camera.current > 2050) setGamePhase("won");
          const px = 190;
          const py = player.current.y;
          for (const item of obstacles.current) {
            const ox = item.x - camera.current;
            if (px + 34 > ox && px < ox + item.w && py + 42 > item.y && py < item.y + item.h) setGamePhase("over");
          }
          if (Math.floor(time / 120) !== Math.floor((time - 16) / 120)) setDisplayScore(score.current);
        }

        ctx.fillStyle = "#171b38";
        ctx.fillRect(0, FLOOR, WIDTH, HEIGHT - FLOOR);
        ctx.fillStyle = "#7652d8";
        ctx.fillRect(0, FLOOR, WIDTH, 5);
        for (let i = 0; i < 20; i++) {
          const x = ((i * 70 - camera.current) % (WIDTH + 70) + WIDTH + 70) % (WIDTH + 70);
          ctx.fillStyle = "#9c7cff22";
          ctx.fillRect(x, FLOOR + 22, 34, 4);
        }
        for (const item of obstacles.current) {
          const x = item.x - camera.current;
          if (x < -100 || x > WIDTH + 100) continue;
          ctx.shadowBlur = 18;
          ctx.shadowColor = "#ff5bca";
          ctx.fillStyle = "#ed5fcb";
          ctx.fillRect(x, item.y, item.w, item.h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#ffc5f0";
          ctx.fillRect(x + 5, item.y + 4, Math.max(5, item.w - 10), 4);
        }
        const p = player.current;
        ctx.shadowBlur = 24;
        ctx.shadowColor = "#55baff";
        ctx.fillStyle = "#47b9ff";
        ctx.fillRect(190, p.y, 36, 42);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#e8f7ff";
        ctx.fillRect(197, p.y + 9, 7, 7);
        ctx.fillRect(211, p.y + 9, 7, 7);
        ctx.fillStyle = "#203b70";
        ctx.fillRect(195, p.y + 31, 10, 12);
        ctx.fillRect(211, p.y + 31, 10, 12);
      } else {
        if (phaseRef.current === "playing") {
          if (keys.current["arrowleft"] || keys.current.a) player.current.x -= 7 * dt;
          if (keys.current["arrowright"] || keys.current.d) player.current.x += 7 * dt;
          player.current.x = Math.max(285, Math.min(635, player.current.x));
          speed.current = Math.min(13, 5 + score.current / 180);
          score.current += speed.current * dt;
          if (obstacles.current.length < 6 && Math.random() < .035 * dt) {
            const lane = [320, 430, 540, 650][Math.floor(Math.random() * 4)];
            obstacles.current.push({ x: lane, y: -70, w: 48, h: 68 });
          }
          obstacles.current = obstacles.current.map((o) => ({ ...o, y: o.y + speed.current * 3 * dt })).filter((o) => o.y < HEIGHT + 80);
          const car = player.current;
          if (obstacles.current.some((o) => Math.abs(o.x - car.x) < 43 && o.y + o.h > 390 && o.y < 475)) setGamePhase("over");
          setDisplayScore(Math.floor(score.current));
        }

        ctx.fillStyle = "#20233c";
        ctx.fillRect(270, 0, 420, HEIGHT);
        ctx.fillStyle = "#555a7a";
        ctx.fillRect(270, 0, 7, HEIGHT);
        ctx.fillRect(683, 0, 7, HEIGHT);
        ctx.strokeStyle = "#d9d9f066";
        ctx.lineWidth = 5;
        ctx.setLineDash([34, 30]);
        ctx.lineDashOffset = -(time / 12) % 64;
        for (const x of [375, 480, 585]) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, HEIGHT); ctx.stroke();
        }
        ctx.setLineDash([]);
        for (const o of obstacles.current) {
          ctx.fillStyle = "#ff6b82";
          ctx.shadowBlur = 14; ctx.shadowColor = "#ff5475";
          ctx.fillRect(o.x - 24, o.y, o.w, o.h);
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#ffd4dc";
          ctx.fillRect(o.x - 16, o.y + 10, 10, 8);
          ctx.fillRect(o.x + 4, o.y + 10, 10, 8);
        }
        ctx.fillStyle = "#56c6ff";
        ctx.shadowBlur = 22; ctx.shadowColor = "#39baff";
        ctx.fillRect(player.current.x - 22, 390, 44, 72);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#e7f8ff";
        ctx.fillRect(player.current.x - 15, 400, 10, 8);
        ctx.fillRect(player.current.x + 5, 400, 10, 8);
        ctx.fillStyle = "#132c4a";
        ctx.fillRect(player.current.x - 17, 442, 12, 10);
        ctx.fillRect(player.current.x + 5, 442, 12, 10);
      }

      ctx.fillStyle = "#ffffffcc";
      ctx.font = "700 18px Arial";
      ctx.fillText(mode === "obby" ? "NEON OBBY" : "BLOCK RACERS", 28, 38);
      ctx.fillStyle = "#a9a8c5";
      ctx.font = "12px Arial";
      ctx.fillText(mode === "obby" ? "REACH THE PORTAL" : "DODGE THE TRAFFIC", 29, 59);
      if (phaseRef.current !== "playing") {
        ctx.fillStyle = "#050611aa";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff";
        ctx.font = "700 42px Arial";
        const message = phaseRef.current === "ready" ? "READY TO PLAY?" : phaseRef.current === "paused" ? "PAUSED" : phaseRef.current === "won" ? "LEVEL COMPLETE!" : "GAME OVER";
        ctx.fillText(message, WIDTH / 2, HEIGHT / 2 - 12);
        ctx.fillStyle = "#c1b8e5";
        ctx.font = "16px Arial";
        ctx.fillText(phaseRef.current === "ready" ? (mode === "obby" ? "Jump over the neon blocks and reach the portal" : "Move left and right to avoid the blocks") : "Press the button below to play again", WIDTH / 2, HEIGHT / 2 + 24);
        ctx.textAlign = "left";
      }
      frame = window.requestAnimationFrame(draw);
    };
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [mode, setGamePhase, start]);

  const hold = (key: string, pressed: boolean) => { keys.current[key] = pressed; };
  const jump = () => {
    if (phaseRef.current === "playing" && player.current.grounded) {
      player.current.vy = -15;
      player.current.grounded = false;
    }
  };

  return (
    <section className="game-player">
      <div className="game-player-top">
        <div><span className="section-kicker">PLAYABLE BROWSER GAME</span><h2>{title}</h2></div>
        <div className="game-score">SCORE <b>{displayScore}</b></div>
      </div>
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="game-canvas" aria-label={title + " game area"} />
      <div className="game-player-controls">
        <div className="control-hint">{mode === "obby" ? "SPACE / ↑ / W  ·  JUMP" : "← → / A D  ·  STEER"} <span> P · PAUSE</span></div>
        <div className="touch-controls">
          {mode === "obby" ? (
            <button type="button" onPointerDown={jump} className="touch-control touch-jump">JUMP ↑</button>
          ) : (
            <>
              <button type="button" onPointerDown={() => hold("arrowleft", true)} onPointerUp={() => hold("arrowleft", false)} onPointerLeave={() => hold("arrowleft", false)} className="touch-control">←</button>
              <button type="button" onPointerDown={() => hold("arrowright", true)} onPointerUp={() => hold("arrowright", false)} onPointerLeave={() => hold("arrowright", false)} className="touch-control">→</button>
            </>
          )}
        </div>
        <div className="game-actions">
          <button type="button" className="button button-primary button-large" onClick={phase === "playing" ? () => setGamePhase("paused") : start}>{phase === "ready" ? "Start game" : phase === "playing" ? "Pause" : phase === "paused" ? "Resume" : "Play again"}</button>
          <button type="button" className="button button-outline" onClick={reset}>Restart</button>
        </div>
      </div>
    </section>
  );
}
