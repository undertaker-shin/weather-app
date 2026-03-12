"use client";

import { useEffect, useMemo, useState } from "react";

type Point = { x: number; y: number };
type Direction = "up" | "down" | "left" | "right";

const GRID_SIZE = 20;
const TICK_MS = 140;

function nextFoodPosition(exclude: Point[]): Point {
  // Simple random cell that is not currently occupied by the snake
  // (in practice collisions are very unlikely with this grid size).
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const x = Math.floor(Math.random() * GRID_SIZE);
    const y = Math.floor(Math.random() * GRID_SIZE);
    if (!exclude.some((p) => p.x === x && p.y === y)) return { x, y };
  }
}

function advanceSnake(
  snake: Point[],
  dir: Direction,
  food: Point
): { nextSnake: Point[]; ate: boolean; dead: boolean } {
  const head = snake[0];
  let nextHead: Point = head;

  if (dir === "up") nextHead = { x: head.x, y: head.y - 1 };
  if (dir === "down") nextHead = { x: head.x, y: head.y + 1 };
  if (dir === "left") nextHead = { x: head.x - 1, y: head.y };
  if (dir === "right") nextHead = { x: head.x + 1, y: head.y };

  // Hit wall
  if (
    nextHead.x < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y < 0 ||
    nextHead.y >= GRID_SIZE
  ) {
    return { nextSnake: snake, ate: false, dead: true };
  }

  // Hit self
  if (snake.some((p) => p.x === nextHead.x && p.y === nextHead.y)) {
    return { nextSnake: snake, ate: false, dead: true };
  }

  const ate = nextHead.x === food.x && nextHead.y === food.y;
  const body = ate ? snake : snake.slice(0, snake.length - 1);
  const nextSnake = [nextHead, ...body];

  return { nextSnake, ate, dead: false };
}

export default function SnakePage() {
  const [snake, setSnake] = useState<Point[]>([{ x: 8, y: 10 }]);
  const [direction, setDirection] = useState<Direction>("right");
  const [pendingDir, setPendingDir] = useState<Direction | null>(null);
  const [food, setFood] = useState<Point>(() =>
    nextFoodPosition([{ x: 8, y: 10 }])
  );
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  const score = useMemo(() => snake.length - 1, [snake.length]);

  function resetGame() {
    const start: Point = { x: 8, y: 10 };
    setSnake([start]);
    setDirection("right");
    setPendingDir(null);
    setFood(nextFoodPosition([start]));
    setRunning(true);
    setGameOver(false);
  }

  // Handle keyboard input
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === " " && !running) {
        resetGame();
        return;
      }

      let next: Direction | null = null;
      if (e.key === "ArrowUp" || e.key === "w") next = "up";
      if (e.key === "ArrowDown" || e.key === "s") next = "down";
      if (e.key === "ArrowLeft" || e.key === "a") next = "left";
      if (e.key === "ArrowRight" || e.key === "d") next = "right";
      if (!next) return;

      setPendingDir((current) => next ?? current);
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [running]);

  // Game loop
  useEffect(() => {
    if (!running || gameOver) return;

    const timer = window.setInterval(() => {
      setSnake((currentSnake) => {
        if (currentSnake.length === 0) return currentSnake;

        setDirection((currentDir) => {
          let nextDir = currentDir;

          if (pendingDir) {
            const opp: Record<Direction, Direction> = {
              up: "down",
              down: "up",
              left: "right",
              right: "left",
            };
            if (pendingDir !== opp[currentDir]) nextDir = pendingDir;
          }

          const result = advanceSnake(currentSnake, nextDir, food);

          if (result.dead) {
            setGameOver(true);
            setRunning(false);
            return nextDir;
          }

          if (result.ate) {
            setFood(nextFoodPosition(result.nextSnake));
          }

          setPendingDir(null);
          setSnake(result.nextSnake);
          return nextDir;
        });

        return currentSnake;
      });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [running, gameOver, food, pendingDir]);

  const cells: ("empty" | "snake-head" | "snake-body" | "food")[][] =
    Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => "empty" as const)
    );

  snake.forEach((p, index) => {
    if (p.y < 0 || p.y >= GRID_SIZE || p.x < 0 || p.x >= GRID_SIZE) return;
    cells[p.y][p.x] = index === 0 ? "snake-head" : "snake-body";
  });

  if (food.y >= 0 && food.y < GRID_SIZE && food.x >= 0 && food.x < GRID_SIZE) {
    if (cells[food.y][food.x] === "empty") {
      cells[food.y][food.x] = "food";
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 pb-10">
      <div className="w-full max-w-2xl rounded-3xl border border-glass-border bg-glass-bg shadow-glass backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 text-xs text-slate-200/90 sm:text-sm">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300/80">
              Mạnh Trần mini game
            </span>
            <span className="text-sm font-medium text-slate-50">
              Rắn săn mồi cổ điển
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-300/80">
            <span>
              Điểm:{" "}
              <span className="font-semibold text-emerald-300">{score}</span>
            </span>
            <span className="hidden sm:inline">
              Điều khiển: phím mũi tên / WASD
            </span>
          </div>
        </div>

        <div className="space-y-4 px-6 py-5 sm:py-6">
          <div
            className="mx-auto aspect-square w-full max-w-lg rounded-2xl bg-black/40 p-3 ring-1 ring-white/10"
            aria-label="Bảng chơi rắn săn mồi"
          >
            <div
              className="grid h-full w-full gap-[2px] rounded-xl bg-black/40 p-[2px]"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              }}
            >
              {cells.map((row, y) =>
                row.map((cell, x) => {
                  const key = `${x}-${y}`;
                  let className =
                    "rounded-[4px] bg-white/5 shadow-[0_0_0_1px_rgba(15,23,42,0.85)]";

                  if (cell === "snake-head") {
                    className =
                      "rounded-[6px] bg-emerald-400 shadow-[0_0_0_1px_rgba(16,185,129,0.8)]";
                  } else if (cell === "snake-body") {
                    className =
                      "rounded-[5px] bg-emerald-500/80 shadow-[0_0_0_1px_rgba(16,185,129,0.7)]";
                  } else if (cell === "food") {
                    className =
                      "rounded-[6px] bg-rose-400 shadow-[0_0_0_1px_rgba(248,113,113,0.85)]";
                  }

                  return <div key={key} className={className} />;
                })
              )}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 text-xs text-slate-300/80 sm:flex-row">
            <div className="flex items-center gap-2">
              <span className="hidden text-[11px] uppercase tracking-[0.18em] text-slate-400/80 sm:inline">
                Trạng thái
              </span>
              <span className="rounded-full bg-white/5 px-3 py-1 text-[11px] ring-1 ring-white/10">
                {gameOver
                  ? "Thua rồi! Nhấn Space hoặc nút Chơi lại."
                  : running
                    ? "Đang chơi… ăn nhiều thức ăn để tăng điểm!"
                    : "Nhấn Bắt đầu hoặc phím Space để chơi."}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRunning((prev) => !prev)}
                disabled={gameOver}
                className="rounded-full bg-emerald-500/80 px-4 py-1.5 text-xs font-medium text-emerald-50 ring-1 ring-emerald-300/70 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-900/50 disabled:text-emerald-300/60 disabled:ring-emerald-900/60"
              >
                {running ? "Tạm dừng" : "Bắt đầu"}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-full bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-100 ring-1 ring-white/15 transition hover:bg-white/10 hover:ring-white/30"
              >
                Chơi lại
              </button>
            </div>
          </div>
        </div>
      </div>

      <p className="max-w-xl text-center text-xs text-slate-300/80">
        Mini game được tích hợp trực tiếp trong Mạnh Trần Weather App. Dùng
        phím mũi tên hoặc WASD để điều khiển rắn, cố gắng ăn càng nhiều thức ăn
        càng tốt mà không chạm vào tường hoặc vào chính mình.
      </p>
    </main>
  );
}

