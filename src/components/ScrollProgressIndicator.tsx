"use client";

import { motion, useReducedMotion, useScroll } from "framer-motion";

export default function ScrollProgressIndicator() {
  const { scrollYProgress } = useScroll();
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div
      aria-hidden="true"
      className="hidden lg:flex fixed right-6 xl:right-8 bottom-10 z-30 flex-col items-center gap-3 pointer-events-none select-none"
    >
      <span className="text-[0.625rem] font-semibold tracking-[0.22em] text-slate-500 [writing-mode:vertical-rl] rotate-180">
        SCROLL
      </span>

      <div className="relative w-[2px] h-16 rounded-full bg-slate-400/30 overflow-hidden">
        <motion.div
          style={{ scaleY: scrollYProgress }}
          transition={reducedMotion ? { duration: 0 } : undefined}
          className="w-full h-full bg-brand-primary origin-top"
        />
      </div>

      <span className="w-1.5 h-1.5 rounded-full bg-brand-primary/80" />
    </div>
  );
}
