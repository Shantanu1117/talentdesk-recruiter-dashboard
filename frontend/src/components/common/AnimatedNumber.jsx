import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export const AnimatedNumber = ({ value = 0, duration = 0.75, suffix = '', prefix = '' }) => {
  const numericTarget = Number(value) || 0;
  const [display, setDisplay] = useState(numericTarget);
  const counterRef = useRef({ val: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReduced) {
      setDisplay(numericTarget);
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.to(counterRef.current, {
        val: numericTarget,
        duration,
        ease: 'power2.out',
        onUpdate: () => {
          setDisplay(Math.round(counterRef.current.val));
        }
      });
    });

    return () => ctx.revert();
  }, [numericTarget, duration]);

  return (
    <span>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};
