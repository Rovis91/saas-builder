import { useState, useRef, useEffect, createContext, useContext, useMemo, useCallback, lazy, Suspense } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PublicNavbar from '@/components/shared/public-navbar';

/**
 * Interactive demo page with scroll-based navigation
 *
 * This component provides a full-screen scrolling demo experience with lazy-loaded slides.
 * It uses Intersection Observer API to detect which slide is currently visible and manages
 * focus state across slides. Features include smooth scrolling, scroll indicators, and
 * performance optimizations through lazy loading.
 *
 * This is a template implementation with 3 generic example slides that can be easily
 * customized for any SaaS product.
 *
 * Usage: Render as a standalone page for product demonstrations or onboarding flows
 *
 * Extension points:
 * - Replace example slides in @/components/demo/slides/ with your product-specific content
 * - Add new slides by creating components and updating the SLIDES array
 * - Modify SLIDES array to change slide order or add/remove slides
 * - Customize scroll behavior by adjusting Intersection Observer thresholds
 * - Add slide-specific interactions through the DemoFocusContext
 */

// Lazy load slide components for better initial loading performance
const DemoIntroSlide = lazy(() => import('@/components/demo/demo-intro-slide'));
const DemoFeaturesSlide = lazy(() => import('@/components/demo/demo-features-slide'));
const DemoGetStartedSlide = lazy(() => import('@/components/demo/demo-get-started-slide'));

// Loading fallback component
const SlideLoadingFallback = () => (
  <div className="h-screen w-full flex items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-4">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  </div>
);

// Slide identifiers
const SLIDES = [
  'intro',
  'features',
  'get-started'
];

// Simple throttle utility
const throttle = (func: (...args: unknown[]) => void, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let lastExecTime = 0;
  return (...args: unknown[]) => {
    const currentTime = Date.now();

    if (currentTime - lastExecTime > delay) {
      func(...args);
      lastExecTime = currentTime;
    } else {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func(...args);
        lastExecTime = Date.now();
      }, delay - (currentTime - lastExecTime));
    }
  };
};

// Context to manage which slide is currently focused
const DemoFocusContext = createContext<{
  focusedSlide: string | null;
  setFocusedSlide: (slideId: string | null) => void;
  scrollToNext: () => void;
}>({
  focusedSlide: null,
  setFocusedSlide: () => {},
  scrollToNext: () => {},
});

const Demo = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [focusedSlide, setFocusedSlide] = useState<string | null>(SLIDES[0]);
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToNext = useCallback(() => {
    const nextSlide = currentSlide + 1;
    if (nextSlide < SLIDES.length && slideRefs.current[nextSlide]) {
      slideRefs.current[nextSlide]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentSlide]);

  // Detect which slide is currently visible using single Intersection Observer
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        // Debounce state updates to prevent excessive re-renders
        if (timeoutId) clearTimeout(timeoutId);

        timeoutId = setTimeout(() => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
              const slideIndex = slideRefs.current.indexOf(entry.target as HTMLElement);
              if (slideIndex !== -1 && slideIndex !== currentSlide) {
                setCurrentSlide(slideIndex);
                setFocusedSlide(SLIDES[slideIndex]);
              }
            }
          });
        }, 100); // 100ms debounce
      },
      { threshold: 0.5 } // Single threshold instead of array
    );

    slideRefs.current.forEach((slide) => {
      if (slide) observer.observe(slide);
    });

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Show/hide scroll indicator based on current slide and user activity
  useEffect(() => {
    const isLastSlide = currentSlide === SLIDES.length - 1;
    if (isLastSlide) {
      setShowScrollIndicator(false);
      return;
    }

    // Show indicator initially
    setShowScrollIndicator(true);

    // Throttled scroll handler to prevent excessive calls
    const handleScroll = throttle(() => {
      setShowScrollIndicator(false);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        if (currentSlide < SLIDES.length - 1) {
          setShowScrollIndicator(true);
        }
      }, 3000);
    }, 200); // Throttle to max once per 200ms

    const container = containerRef.current;
    container?.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container?.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [currentSlide]);

  // Preload next slides for better UX - load next slide immediately
  useEffect(() => {
    // Preload features slide (likely to be viewed next)
    const preloadSlides = async () => {
      try {
        await import('@/components/demo/demo-features-slide');
      } catch (error) {
        console.warn('Failed to preload slides:', error);
      }
    };

    // Delay preload slightly to prioritize initial render
    const timer = setTimeout(preloadSlides, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    focusedSlide,
    setFocusedSlide,
    scrollToNext
  }), [focusedSlide, scrollToNext]);

  return (
    <DemoFocusContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className="h-screen overflow-y-auto snap-y snap-mandatory scroll-smooth"
        style={{ 
          WebkitOverflowScrolling: 'touch',
          scrollSnapType: 'y mandatory'
        }}
      >
        {/* Public Navbar */}
        <PublicNavbar />

        <section ref={(el) => { slideRefs.current[0] = el; }} className="h-screen w-full snap-start snap-always">
          <Suspense fallback={<SlideLoadingFallback />}>
            <DemoIntroSlide />
          </Suspense>
        </section>
        <section ref={(el) => { slideRefs.current[1] = el; }} className="h-screen w-full snap-start snap-always">
          <Suspense fallback={<SlideLoadingFallback />}>
            <DemoFeaturesSlide />
          </Suspense>
        </section>
        <section ref={(el) => { slideRefs.current[2] = el; }} className="h-screen w-full snap-start snap-always">
          <Suspense fallback={<SlideLoadingFallback />}>
            <DemoGetStartedSlide />
          </Suspense>
        </section>
      </div>

      {/* Global Scroll Indicator */}
      <AnimatePresence>
        {showScrollIndicator && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="fixed bottom-6 md:bottom-8 left-1/2 transform -translate-x-1/2 z-40 pointer-events-none"
          >
            <div className="flex flex-col items-center gap-2 px-3 py-2 md:px-4 bg-background/80 backdrop-blur-sm border border-border/50 rounded-full shadow-lg">
            <span data-testid="scroll-indicator" className="text-xs md:text-sm font-medium text-muted-foreground whitespace-nowrap">
              Scroll to continue
            </span>
              <ChevronDown className="w-4 h-4 text-muted-foreground animate-bounce" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </DemoFocusContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useDemoFocus = () => useContext(DemoFocusContext);

export default Demo;
