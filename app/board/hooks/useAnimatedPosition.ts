"use client";

import { useState, useEffect, useRef } from "react";
import { getPathPositions } from "@/lib/monopoly/grid";

export function useAnimatedPosition(targetPosition: number, _playerId: string): number {
  const [displayPosition, setDisplayPosition] = useState(targetPosition);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevPositionRef = useRef(targetPosition);

  useEffect(() => {
    const prevPosition = prevPositionRef.current;
    if (prevPosition !== targetPosition && !isAnimating) {
      const path = getPathPositions(prevPosition, targetPosition);
      if (path.length > 0 && path.length <= 12) {
        setIsAnimating(true);
        const stepDuration = Math.min(150, 800 / path.length);
        path.forEach((pos, index) => {
          setTimeout(() => {
            setDisplayPosition(pos);
            if (index === path.length - 1) setIsAnimating(false);
          }, stepDuration * (index + 1));
        });
      } else {
        setDisplayPosition(targetPosition);
      }
      prevPositionRef.current = targetPosition;
    }
  }, [targetPosition, isAnimating]);

  return displayPosition;
}
