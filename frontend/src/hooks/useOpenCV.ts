import { useState, useEffect } from 'react';

declare global {
  interface Window {
    cv: any;
  }
}

export const useOpenCV = () => {
  const [cvReady, setCvReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (window.cv && window.cv.Mat) {
      setCvReady(true);
      return;
    }

    const existingScript = document.getElementById('opencv-script');
    if (existingScript) {
      const checkCv = setInterval(() => {
        if (window.cv && window.cv.Mat) {
          clearInterval(checkCv);
          setCvReady(true);
        }
      }, 100);
      return () => clearInterval(checkCv);
    }

    const script = document.createElement('script');
    script.id = 'opencv-script';
    script.src = 'https://docs.opencv.org/4.8.0/opencv.js';
    script.async = true;

    script.onload = () => {
      const cv = window.cv;
      if (cv && typeof cv.onRuntimeInitialized !== 'undefined') {
        cv.onRuntimeInitialized = () => {
          setCvReady(true);
        };
      } else {
        const checkCv = setInterval(() => {
          if (window.cv && window.cv.Mat) {
            clearInterval(checkCv);
            setCvReady(true);
          }
        }, 100);
      }
    };

    script.onerror = () => {
      setError(true);
    };

    document.body.appendChild(script);
  }, []);

  return { cvReady, cv: window.cv, error };
};
