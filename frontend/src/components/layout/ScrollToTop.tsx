//// Scroll To Top Component
//// ใช้สำหรับแสดงปุ่มเลื่อนกลับขึ้นด้านบนของหน้า
//// โดยปุ่มจะแสดงอัตโนมัติเมื่อผู้ใช้ scroll ลงมาจากด้านบน

import React, { useState, useEffect } from "react";
import { TbArrowUp } from "react-icons/tb";

interface ScrollToTopProps {
  containerRef?: React.RefObject<HTMLDivElement>;
}

export const ScrollToTop: React.FC<ScrollToTopProps> = ({ containerRef }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const refScroll = containerRef?.current?.scrollTop || 0;
      const windowScroll =
        window.pageYOffset || document.documentElement.scrollTop;
      const scrollY = Math.max(refScroll, windowScroll);

      if (scrollY > 100) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    const currentContainer = containerRef?.current;
    if (currentContainer) {
      currentContainer.addEventListener("scroll", toggleVisibility, {
        passive: true,
      });
    }

    toggleVisibility();

    return () => {
      window.removeEventListener("scroll", toggleVisibility);
      if (currentContainer) {
        currentContainer.removeEventListener("scroll", toggleVisibility);
      }
    };
  }, [containerRef, containerRef?.current]);

  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Scroll the container if it exists
    if (containerRef?.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }

    // Also scroll the window to be absolutely sure
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-10 right-10 z-[9999] p-4 bg-primary-500 hover:bg-primary-600 text-primary-text rounded-2xl shadow-2xl shadow-primary-500/40 transition-all      group active:scale-90"
      aria-label="Scroll to top"
    >
      <TbArrowUp className="w-6 h-6 transition-transform group-hover:-translate-y-1" />
    </button>
  );
};

export default ScrollToTop;
