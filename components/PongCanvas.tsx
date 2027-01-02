"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";

// Pong around a pixel-drawn "404 / PAGE NOT FOUND". The visitor plays the left
// paddle, the computer the right one.
const GLYPHS: Record<string, string[]> = {
  "0": ["1111", "1001", "1001", "1001", "1111"],
  "4": ["1001", "1001", "1111", "0001", "0001"],
  P: ["1111", "1001", "1111", "1000", "1000"],
  A: ["0110", "1001", "1111", "1001", "1001"],
  G: ["11111", "10000", "10111", "10001", "11111"],
  E: ["1111", "1000", "1111", "1000", "1111"],
  N: ["10001", "11001", "10101", "10011", "10001"],
  O: ["1111", "1001", "1001", "1001", "1111"],
  T: ["11111", "00100", "00100", "00100", "00100"],
  F: ["1111", "1000", "1110", "1000", "1000"],
  U: ["1001", "1001", "1001", "1001", "1111"],
  D: ["1110", "1001", "1001", "1001", "1110"],
};
const ROWS = 5;
const SPACE_COLS = 3;

// Speeds are in pixels per step; fixed steps keep the game equally fast on every display.
const STEP_MS = 1000 / 60;
const BALL_SPEED = 3.5;
const MIN_BALL_DY = 1; // a flat ball would rally forever
const MAX_BALL_DY = 4;
const PLAYER_SPEED = 5;
const COMPUTER_SPEED = 1.5; // slower than the steepest ball, so it can be beaten

const DIRECTIONS: Record<string, number> = { arrowup: -1, w: -1, arrowdown: 1, s: 1 };

interface Pixel {
  x: number;
  y: number;
  size: number;
  hit: boolean;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const textCols = (text: string) =>
  [...text].reduce((cols, char) => cols + (GLYPHS[char]?.[0].length ?? SPACE_COLS) + 1, -1);

function textPixels(text: string, centerX: number, y: number, size: number): Pixel[] {
  const pixels: Pixel[] = [];
  let x = Math.round(centerX - (textCols(text) * size) / 2);
  for (const char of text) {
    const glyph = GLYPHS[char];
    glyph?.forEach((row, r) =>
      [...row].forEach((cell, c) => {
        if (cell === "1") pixels.push({ x: x + c * size, y: y + r * size, size, hit: false });
      })
    );
    x += ((glyph?.[0].length ?? SPACE_COLS) + 1) * size;
  }
  return pixels;
}

export default function PongCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<{ play: () => void; pause: () => void }>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState({ player: 0, computer: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const token = (name: string) => styles.getPropertyValue(`--color-${name}`).trim();
    const colors = {
      pixel: token("fg"),
      hit: token("border"),
      ball: token("accent"),
      player: token("fg"),
      computer: token("fg-muted"),
    };

    let width = 0;
    let height = 0;
    let pixels: Pixel[] = [];
    let ball = { x: 0, y: 0, dx: 0, dy: 0, radius: 0 };
    let player: Paddle = { x: 0, y: 0, width: 0, height: 0 };
    let computer: Paddle = { ...player };
    let serveFromTop = true;
    const held = new Set<string>(); // movement keys currently down

    // Every serve starts at the computer's side, so the player has time to react.
    const serve = () => {
      const fromTop = serveFromTop;
      serveFromTop = !serveFromTop;
      ball = {
        x: width * 0.9,
        y: height * (fromTop ? 0.15 : 0.85),
        dx: -BALL_SPEED,
        dy: fromTop ? BALL_SPEED : -BALL_SPEED,
        radius: 5,
      };
    };

    const movePaddle = (paddle: Paddle, y: number) => {
      paddle.y = clamp(y, 0, height - paddle.height);
    };

    const reset = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Whole-pixel sizes and positions keep the blocks free of seams.
      const small = clamp(Math.floor((width * 0.7) / textCols("PAGE NOT FOUND")), 1, 6);
      const large = small * 3;
      const gap = large;
      const top = Math.round((height - ROWS * (large + small) - gap) / 2);
      pixels = [
        ...textPixels("404", width / 2, top, large),
        ...textPixels("PAGE NOT FOUND", width / 2, top + ROWS * large + gap, small),
      ];

      const thickness = 6;
      const length = Math.min(width, height) * 0.25;
      const paddle = { y: (height - length) / 2, width: thickness, height: length };
      player = { ...paddle, x: 0 };
      computer = { ...paddle, x: width - thickness };
      serveFromTop = true;
      serve();
      setScore({ player: 0, computer: 0 });
    };

    const update = () => {
      ball.x += ball.dx;
      ball.y += ball.dy;

      const direction = [...held].reduce((sum, key) => sum + DIRECTIONS[key], 0);
      movePaddle(player, player.y + Math.sign(direction) * PLAYER_SPEED);

      // The computer chases the ball when it approaches and drifts back to the middle otherwise.
      const target = (ball.dx > 0 ? ball.y : height / 2) - computer.height / 2;
      movePaddle(computer, computer.y + clamp(target - computer.y, -COMPUTER_SPEED, COMPUTER_SPEED));

      if (ball.y < ball.radius) ball.dy = Math.abs(ball.dy);
      if (ball.y > height - ball.radius) ball.dy = -Math.abs(ball.dy);

      const paddle = ball.dx < 0 ? player : computer;
      const reached =
        ball.dx < 0
          ? ball.x - ball.radius <= player.width && ball.x > 0
          : ball.x + ball.radius >= computer.x && ball.x < width;
      const offset = (ball.y - (paddle.y + paddle.height / 2)) / (paddle.height / 2 + ball.radius);
      if (reached && Math.abs(offset) <= 1) {
        // Hitting the ball away from the paddle's centre returns it at a steeper angle.
        ball.dx = -ball.dx;
        const up = offset < 0 || (offset === 0 && ball.dy < 0);
        ball.dy = Math.max(Math.abs(offset) * MAX_BALL_DY, MIN_BALL_DY) * (up ? -1 : 1);
      } else if (ball.x < -ball.radius) {
        setScore((s) => ({ ...s, computer: s.computer + 1 }));
        serve();
      } else if (ball.x > width + ball.radius) {
        setScore((s) => ({ ...s, player: s.player + 1 }));
        serve();
      }

      for (const p of pixels) {
        if (
          p.hit ||
          ball.x + ball.radius <= p.x ||
          ball.x - ball.radius >= p.x + p.size ||
          ball.y + ball.radius <= p.y ||
          ball.y - ball.radius >= p.y + p.size
        ) {
          continue;
        }
        p.hit = true;
        const offsetX = ball.x - (p.x + p.size / 2);
        const offsetY = ball.y - (p.y + p.size / 2);
        if (Math.abs(offsetX) > Math.abs(offsetY)) ball.dx = -ball.dx;
        else ball.dy = -ball.dy;
        break;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of pixels) {
        ctx.fillStyle = p.hit ? colors.hit : colors.pixel;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.fillStyle = colors.player;
      ctx.fillRect(player.x, player.y, player.width, player.height);
      ctx.fillStyle = colors.computer;
      ctx.fillRect(computer.x, computer.y, computer.width, computer.height);
      ctx.fillStyle = colors.ball;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    };

    let running = false;
    let frame = 0;
    let last = 0;
    let pending = 0;
    const loop = (now: number) => {
      // Cap the catch-up after a stall, e.g. when the tab was in the background.
      pending += Math.min(now - last, 100);
      last = now;
      for (; pending >= STEP_MS; pending -= STEP_MS) update();
      draw();
      frame = requestAnimationFrame(loop);
    };

    const pause = () => {
      running = false;
      held.clear();
      cancelAnimationFrame(frame);
    };
    const play = () => {
      pause();
      running = true;
      last = performance.now();
      pending = 0;
      frame = requestAnimationFrame(loop);
    };
    gameRef.current = { play, pause };

    // Movement keys only count during play, so the arrows still scroll the page when paused.
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (!running || !(key in DIRECTIONS) || e.ctrlKey || e.altKey || e.metaKey) return;
      if ((e.target as Element).closest("input, textarea, select")) return;
      e.preventDefault();
      held.add(key);
    };
    const onKeyUp = (e: KeyboardEvent) => held.delete(e.key.toLowerCase());
    const onBlur = () => held.clear();
    const onPointerMove = (e: PointerEvent) => {
      if (running) movePaddle(player, e.clientY - canvas.getBoundingClientRect().top - player.height / 2);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    canvas.addEventListener("pointermove", onPointerMove);

    // Resizing starts a new, paused round.
    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      pause();
      setPlaying(false);
      reset();
      draw();
    });
    observer.observe(canvas);
    return () => {
      pause();
      observer.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      canvas.removeEventListener("pointermove", onPointerMove);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (playing) gameRef.current?.play();
    else gameRef.current?.pause();
  }, [playing]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
      // Space already activates focused buttons and links.
      if ((e.target as Element).closest("a, button, input, textarea, select")) return;
      // With reduced motion, only the button can start the animation.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      setPlaying((p) => !p);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="noscript:hidden">
      {/* 482px wide including the border, so the canvas itself is 480x270. */}
      <div className="w-full max-w-[482px] overflow-hidden rounded-md border border-border">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Pong: you play the left paddle, the computer plays the right one"
          className={`block aspect-video w-full ${playing ? "touch-none" : ""}`}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</Button>
        <span className="text-xs text-fg-muted motion-reduce:hidden pointer-coarse:hidden">or press Space</span>
        <span className="font-mono text-xs text-fg-muted">
          You {score.player} : {score.computer} Computer
        </span>
      </div>
      <p className="mt-2 text-xs text-fg-muted">
        Move the left paddle with the arrow keys, W and S, your mouse, or a finger.
      </p>
    </div>
  );
}
