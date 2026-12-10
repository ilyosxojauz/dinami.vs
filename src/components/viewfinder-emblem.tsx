'use client';

import {motion, useMotionValue, useReducedMotion, useSpring} from 'motion/react';
import {viewfinder} from '@/data/viewfinder';

export function ViewfinderEmblem() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, {stiffness: 150, damping: 24});
  const springY = useSpring(y, {stiffness: 150, damping: 24});

  return (
    <div className="hud-optics" aria-hidden="true"
      onPointerMove={event => {
        if (reduce || event.pointerType !== 'mouse') return;
        const box = event.currentTarget.getBoundingClientRect();
        x.set(((event.clientX - box.left) / box.width - 0.5) * 26);
        y.set(((event.clientY - box.top) / box.height - 0.5) * 22);
      }}
      onPointerLeave={() => {x.set(0); y.set(0);}}>
      <div className="hud-optics-field">
        <div className="hud-optics-ring hud-optics-ring--outer" />
        <div className="hud-optics-ring hud-optics-ring--middle" />
        <div className="hud-optics-ring hud-optics-ring--inner" />
        <span className="hud-optics-axis hud-optics-axis--x" />
        <span className="hud-optics-axis hud-optics-axis--y" />
        <span className="hud-optics-mark hud-optics-mark--top">+</span>
        <span className="hud-optics-mark hud-optics-mark--right">+</span>
        <span className="hud-optics-mark hud-optics-mark--bottom">+</span>
        <span className="hud-optics-mark hud-optics-mark--left">+</span>
        <motion.div className="hud-optics-logo" style={{x: reduce ? 0 : springX, y: reduce ? 0 : springY}}>
          <span className="hud-optics-disc" />
          <span className="hud-optics-word">{viewfinder.monogram}<i /></span>
        </motion.div>
      </div>
    </div>
  );
}
