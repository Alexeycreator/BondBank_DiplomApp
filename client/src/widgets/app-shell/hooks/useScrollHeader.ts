import { useEffect, useRef, useState } from "react";

export function useScrollHeader(threshold = 8) {
  const [visible, setVisible] = useState(true);
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      if (y <= threshold) {
        setVisible(true);
      } else if (y > lastYRef.current + threshold) {
        setVisible(false);
      } else if (y < lastYRef.current - threshold) {
        setVisible(true);
      }
      lastYRef.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return visible;
}