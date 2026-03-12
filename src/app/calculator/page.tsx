"use client";

import { useMemo, useState } from "react";

type Op = "+" | "-" | "×" | "÷" | null;

export default function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [justEvaluated, setJustEvaluated] = useState(false);

  function inputDigit(digit: string) {
    setDisplay((prev) => {
      if (justEvaluated) {
        setJustEvaluated(false);
        return digit;
      }
      if (prev === "0") return digit;
      if (prev.replace(".", "").length >= 12) return prev;
      return prev + digit;
    });
  }

  function inputDot() {
    setDisplay((prev) => {
      if (justEvaluated) {
        setJustEvaluated(false);
        return "0.";
      }
      if (prev.includes(".")) return prev;
      return `${prev}.`;
    });
  }

  function clearAll() {
    setDisplay("0");
    setStored(null);
    setOp(null);
    setJustEvaluated(false);
  }

  function toggleSign() {
    setDisplay((prev) => {
      if (prev === "0") return prev;
      return prev.startsWith("-") ? prev.slice(1) : `-${prev}`;
    });
  }

  function percent() {
    setDisplay((prev) => {
      const n = Number(prev);
      if (Number.isNaN(n)) return prev;
      return String(n / 100);
    });
  }

  function chooseOp(next: Exclude<Op, null>) {
    setStored((prevStored) => {
      const current = Number(display);
      if (prevStored === null || op === null || justEvaluated) {
        return current;
      }
      return evaluate(prevStored, op, current);
    });
    setOp(next);
    setDisplay("0");
    setJustEvaluated(false);
  }

  function evaluate(a: number, operation: Exclude<Op, null>, b: number): number {
    switch (operation) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? NaN : a / b;
    }
  }

  function equals() {
    if (stored === null || op === null) return;
    const current = Number(display);
    const result = evaluate(stored, op, current);
    if (Number.isNaN(result) || !Number.isFinite(result)) {
      setDisplay("Lỗi");
    } else {
      setDisplay(String(result));
    }
    setStored(null);
    setOp(null);
    setJustEvaluated(true);
  }

  const formattedDisplay = useMemo(() => display, [display]);

  const buttons: Array<
    { label: string; type: "digit" | "op" | "fn"; op?: Op }[]
  > = [
    [
      { label: "AC", type: "fn" },
      { label: "+/-", type: "fn" },
      { label: "%", type: "fn" },
      { label: "÷", type: "op", op: "÷" },
    ],
    [
      { label: "7", type: "digit" },
      { label: "8", type: "digit" },
      { label: "9", type: "digit" },
      { label: "×", type: "op", op: "×" },
    ],
    [
      { label: "4", type: "digit" },
      { label: "5", type: "digit" },
      { label: "6", type: "digit" },
      { label: "-", type: "op", op: "-" },
    ],
    [
      { label: "1", type: "digit" },
      { label: "2", type: "digit" },
      { label: "3", type: "digit" },
      { label: "+", type: "op", op: "+" },
    ],
    [
      { label: "0", type: "digit" },
      { label: ".", type: "digit" },
      { label: "=", type: "fn" },
    ],
  ];

  function handlePress(btn: (typeof buttons)[number][number]) {
    if (btn.type === "digit") {
      if (btn.label === ".") inputDot();
      else inputDigit(btn.label);
      return;
    }
    if (btn.type === "fn") {
      if (btn.label === "AC") clearAll();
      else if (btn.label === "+/-") toggleSign();
      else if (btn.label === "%") percent();
      else if (btn.label === "=") equals();
      return;
    }
    if (btn.type === "op" && btn.op) {
      chooseOp(btn.op as Exclude<Op, null>);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 pb-10">
      <div className="w-full max-w-sm rounded-3xl border border-glass-border bg-black/60 shadow-glass backdrop-blur-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-slate-200/80">
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400/90">
            Mạnh Trần tiện ích
          </span>
          <span className="text-xs font-medium text-slate-50">
            Máy tính đơn giản
          </span>
        </div>

        <div className="space-y-4 px-5 py-4">
          <div className="rounded-2xl bg-slate-900/80 px-4 py-5 text-right ring-1 ring-white/10">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
              Kết quả
            </div>
            <div className="mt-1 text-3xl font-semibold tabular-nums text-slate-50">
              {formattedDisplay}
            </div>
          </div>

          <div className="space-y-2">
            {buttons.map((row, rowIndex) => (
              <div key={rowIndex} className="flex gap-2">
                {row.map((btn, index) => {
                  const isZero = btn.label === "0" && rowIndex === 4 && index === 0;
                  const isOp = btn.type === "op";
                  const isEquals = btn.label === "=";

                  let base =
                    "flex-1 rounded-2xl px-3 py-3 text-sm font-medium text-center transition select-none";

                  if (isZero) base += " basis-[50%]";

                  if (isOp) {
                    base +=
                      " bg-amber-500/90 text-slate-900 ring-1 ring-amber-300/80 hover:bg-amber-400";
                    if (op && btn.op === op) {
                      base += " bg-amber-300 text-slate-900";
                    }
                  } else if (isEquals) {
                    base +=
                      " bg-emerald-500/90 text-slate-900 ring-1 ring-emerald-300/80 hover:bg-emerald-400";
                  } else if (btn.type === "fn") {
                    base +=
                      " bg-slate-700/80 text-slate-100 ring-1 ring-slate-500/80 hover:bg-slate-600/80";
                  } else {
                    base +=
                      " bg-slate-800/80 text-slate-50 ring-1 ring-slate-700/80 hover:bg-slate-700/80";
                  }

                  return (
                    <button
                      key={btn.label}
                      type="button"
                      className={base}
                      onClick={() => handlePress(btn)}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <p className="max-w-xl text-center text-xs text-slate-300/80">
        Máy tính đơn giản theo phong cách macOS, phù hợp để tính nhanh các phép
        cộng, trừ, nhân, chia ngay trong Mạnh Trần Weather App.
      </p>
    </main>
  );
}

