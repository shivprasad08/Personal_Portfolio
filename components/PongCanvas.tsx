"use client";

import { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/Button";

// Self-playing Pong that bounces off a pixel-drawn "404 / PAGE NOT FOUND".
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
      paddle: token("fg-muted"),
    };

    let width = 0;
    let height = 0;
    let pixels: Pixel[] = [];
    let ball = { x: 0, y: 0, dx: 0, dy: 0, radius: 0 };
    let sides: Paddle[] = []; // left, right
    let ends: Paddle[] = []; // top, bottom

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
      ball = { x: width * 0.9, y: height * 0.15, dx: -2.5, dy: 2.5, radius: 5 };
      sides = [0, width - thickness].map((x) => ({
        x,
        y: (height - length) / 2,
        width: thickness,
        height: length,
      }));
      ends = [0, height - thickness].map((y) => ({
        x: (width - length) / 2,
        y,
        width: length,
        height: thickness,
      }));
    };

    const update = () => {
      ball.x += ball.dx;
      ball.y += ball.dy;

      // The paddles follow the ball; the walls behind them keep it in play.
      for (const p of sides) {
        p.y += (clamp(ball.y - p.height / 2, 0, height - p.height) - p.y) * 0.1;
      }
      for (const p of ends) {
        p.x += (clamp(ball.x - p.width / 2, 0, width - p.width) - p.x) * 0.1;
      }
      const inset = sides[0].width + ball.radius;
      if (ball.x < inset) ball.dx = Math.abs(ball.dx);
      if (ball.x > width - inset) ball.dx = -Math.abs(ball.dx);
      if (ball.y < inset) ball.dy = Math.abs(ball.dy);
      if (ball.y > height - inset) ball.dy = -Math.abs(ball.dy);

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
      ctx.fillStyle = colors.paddle;
      for (const p of [...sides, ...ends]) ctx.fillRect(p.x, p.y, p.width, p.height);
      ctx.fillStyle = colors.ball;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
    };

    let frame = 0;
    const loop = () => {
      update();
      draw();
      frame = requestAnimationFrame(loop);
    };

    const pause = () => cancelAnimationFrame(frame);
    const play = () => {
      pause();
      frame = requestAnimationFrame(loop);
    };
    gameRef.current = { play, pause };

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
    <div>
      {/* 482px wide including the border, so the canvas itself is 480x270. */}
      <div className="w-full max-w-[482px] overflow-hidden rounded-md border border-border">
        <canvas ref={canvasRef} aria-hidden="true" className="block aspect-video w-full" />
      </div>
      <div className="mt-4 flex items-center gap-3">
        <Button onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Play"}</Button>
        <span className="text-xs text-fg-muted motion-reduce:hidden">or press Space</span>
      </div>
    </div>
  );
}
