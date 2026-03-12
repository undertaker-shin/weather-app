import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      boxShadow: {
        glass: "0 10px 40px rgba(2, 6, 23, 0.35)",
        macWindow:
          "0 20px 60px rgba(0,0,0,0.35), 0 2px 0 rgba(255,255,255,0.06) inset",
      },
      colors: {
        glass: {
          border: "rgba(255, 255, 255, 0.14)",
          bg: "rgba(255, 255, 255, 0.08)",
        },
        mac: {
          border: "rgba(255,255,255,0.14)",
          bg: "rgba(255,255,255,0.10)",
          titlebar: "rgba(255,255,255,0.12)",
        },
      },
      backgroundImage: {
        "deep-blue":
          "radial-gradient(1200px 800px at 10% 0%, rgba(56, 189, 248, 0.22), transparent 55%), radial-gradient(900px 700px at 90% 10%, rgba(59, 130, 246, 0.22), transparent 60%), linear-gradient(180deg, #020617 0%, #06152e 45%, #020617 100%)",
        "mac-wallpaper":
          "radial-gradient(1200px 800px at 20% 20%, rgba(255, 99, 132, 0.22), transparent 55%), radial-gradient(1100px 900px at 80% 30%, rgba(99, 102, 241, 0.25), transparent 55%), radial-gradient(900px 700px at 50% 90%, rgba(34, 211, 238, 0.18), transparent 60%), linear-gradient(180deg, #0b1020 0%, #070a12 45%, #05060a 100%)",
      },
    },
  },
  plugins: []
} satisfies Config;

