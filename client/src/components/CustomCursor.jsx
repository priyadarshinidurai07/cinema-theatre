import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) {
      setIsTouch(true);
      return;
    }

    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!visible) setVisible(true);

      const target = e.target;
      const isInteractive = Boolean(
        target?.closest?.('a, button, [role="button"], input, select, textarea, label')
      );
      setHovering(isInteractive);
    };

    const handleDown = () => setClicking(true);
    const handleUp = () => setClicking(false);
    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('mousedown', handleDown);
    window.addEventListener('mouseup', handleUp);
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [mouseX, mouseY, visible]);

  if (isTouch || !visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Trailing Cinema Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: clicking ? 0.8 : hovering ? 1.55 : 1,
          borderColor: hovering ? 'rgba(245, 197, 24, 0.85)' : 'rgba(229, 9, 20, 0.65)',
          backgroundColor: hovering ? 'rgba(245, 197, 24, 0.08)' : 'rgba(229, 9, 20, 0.04)',
        }}
        transition={{ duration: 0.15 }}
        className="h-9 w-9 rounded-full border-2 shadow-[0_0_20px_rgba(229,9,20,0.35)]"
      />

      {/* Inner Precision Dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: clicking ? 1.6 : hovering ? 0.5 : 1,
          backgroundColor: hovering ? '#f5c518' : '#e50914',
        }}
        transition={{ duration: 0.1 }}
        className="h-2 w-2 rounded-full shadow-[0_0_10px_rgba(229,9,20,0.8)]"
      />
    </div>
  );
}

