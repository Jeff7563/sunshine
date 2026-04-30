import React, { useState, useEffect } from 'react';
import { TbArrowUp } from 'react-icons/tb';

interface ScrollToTopProps {
  containerRef?: React.RefObject<HTMLDivElement>;
}

export const ScrollToTop: React.FC<ScrollToTopProps> = ({ containerRef }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      const scrollY = containerRef?.current 
        ? containerRef.current.scrollTop 
        : window.pageYOffset;
        
      if (scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    const target = containerRef?.current || window;
    target.addEventListener('scroll', toggleVisibility);

    return () => target.removeEventListener('scroll', toggleVisibility);
  }, [containerRef]);

  const scrollToTop = () => {
    if (containerRef?.current) {
      containerRef.current.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      className="fixed bottom-8 right-8 z-[100] p-4 bg-accent-600 hover:bg-accent-700 text-white rounded-2xl shadow-xl shadow-accent-500/30 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 active:scale-95 group"
      aria-label="Scroll to top"
    >
      <TbArrowUp className="w-6 h-6 transition-transform group-hover:-translate-y-1" />
    </button>
  );
};

export default ScrollToTop;
