"use client";

import { useCallback, useEffect, useRef } from "react";
import confetti from "canvas-confetti";

type CelebrationType = "small" | "big";

interface CelebrationProps {
  type: CelebrationType;
  trigger: boolean;
  onComplete?: () => void;
}

export function Celebration({ type, trigger, onComplete }: CelebrationProps) {
  const hasTriggeredRef = useRef(false);

  const fireSmallCelebration = useCallback(() => {
    // Small burst from the bottom center
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.9, x: 0.5 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b"],
      ticks: 100,
      gravity: 1.2,
      scalar: 0.8,
    });
  }, []);

  const fireBigCelebration = useCallback(() => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;

    // Confetti from left and right
    const fireConfetti = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
      });

      if (Date.now() < animationEnd) {
        requestAnimationFrame(fireConfetti);
      }
    };

    fireConfetti();

    // Big burst from center
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 100,
        origin: { y: 0.6 },
        colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
      });
    }, 500);

    // Stars/shapes
    setTimeout(() => {
      confetti({
        particleCount: 50,
        spread: 180,
        origin: { y: 0.5 },
        shapes: ["circle", "square"],
        scalar: 1.2,
        colors: ["#ffd700", "#ff6b6b", "#4ecdc4"],
      });
    }, 1000);

    // Balloon-like shapes floating up
    setTimeout(() => {
      const colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#f7dc6f", "#bb8fce"];
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          confetti({
            particleCount: 10,
            spread: 30,
            origin: { x: 0.2 + i * 0.15, y: 1 },
            gravity: -0.5,
            ticks: 300,
            shapes: ["circle"],
            scalar: 2,
            colors: [colors[i]],
          });
        }, i * 100);
      }
    }, 1500);
  }, []);

  useEffect(() => {
    if (trigger && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      
      if (type === "small") {
        fireSmallCelebration();
        setTimeout(() => {
          onComplete?.();
        }, 1000);
      } else {
        fireBigCelebration();
        setTimeout(() => {
          onComplete?.();
        }, 3500);
      }
    } else if (!trigger) {
      hasTriggeredRef.current = false;
    }
  }, [trigger, type, fireSmallCelebration, fireBigCelebration, onComplete]);

  return null;
}

// Utility function to trigger celebrations imperatively
export function triggerSmallCelebration() {
  confetti({
    particleCount: 50,
    spread: 60,
    origin: { y: 0.9, x: 0.5 },
    colors: ["#22c55e", "#3b82f6", "#f59e0b"],
    ticks: 100,
    gravity: 1.2,
    scalar: 0.8,
  });
}

export function triggerBigCelebration() {
  const duration = 3000;
  const animationEnd = Date.now() + duration;

  const fireConfetti = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
    });

    if (Date.now() < animationEnd) {
      requestAnimationFrame(fireConfetti);
    }
  };

  fireConfetti();

  setTimeout(() => {
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"],
    });
  }, 500);

  setTimeout(() => {
    confetti({
      particleCount: 50,
      spread: 180,
      origin: { y: 0.5 },
      shapes: ["circle", "square"],
      scalar: 1.2,
      colors: ["#ffd700", "#ff6b6b", "#4ecdc4"],
    });
  }, 1000);

  const colors = ["#ff6b6b", "#4ecdc4", "#45b7d1", "#f7dc6f", "#bb8fce"];
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      confetti({
        particleCount: 10,
        spread: 30,
        origin: { x: 0.2 + i * 0.15, y: 1 },
        gravity: -0.5,
        ticks: 300,
        shapes: ["circle"],
        scalar: 2,
        colors: [colors[i]],
      });
    }, 1500 + i * 100);
  }
}

