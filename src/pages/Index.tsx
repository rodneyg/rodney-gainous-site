import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import { alignPortfolioToHash, hashIdFromLocation } from '@/lib/section-hash';
import Hero from '@/components/Hero';
import ProofSequence from '@/components/ProofSequence';
import AIResearchSection from '@/components/AIResearchSection';
import AIEngineerShowcase from '@/components/AIEngineerShowcase';
import SafeLabSection from '@/components/SafeLabSection';
import PodcastSection from '@/components/PodcastSection';
import YouTubeSection from '@/components/YouTubeSection';
import UnsplashSection from '@/components/UnsplashSection';
import ProjectsSection from '@/components/ProjectsSection';
import WritingSection from '@/components/WritingSection';
import AboutSection from '@/components/AboutSection';
import ExperienceSection from '@/components/ExperienceSection';
import ContactSection from '@/components/ContactSection';
import TechStackBlock from '@/components/TechStackBlock';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';

const slides = [
  { title: 'Introduction', content: <><Hero /><ProofSequence /></> },
  { title: 'Tech Stack', content: <TechStackBlock /> },
  { title: 'Projects', content: <ProjectsSection /> },
  { title: 'AI Research', content: <AIResearchSection /> },
  { title: 'Ask Rodney', content: <AIEngineerShowcase /> },
  { title: 'Safe Lab', content: <SafeLabSection /> },
  { title: 'Experience', content: <ExperienceSection /> },
  { title: 'Writing', content: <WritingSection /> },
  { title: 'Podcast', content: (isActive: boolean) => <PodcastSection isActive={isActive} /> },
  { title: 'YouTube', content: (isActive: boolean) => <YouTubeSection isActive={isActive} /> },
  { title: 'Photography', content: <UnsplashSection /> },
  { title: 'About', content: <AboutSection /> },
  { title: 'Contact', content: <><ContactSection /><Footer /></> },
];

function slideIndex(deck: HTMLElement) {
  return Math.max(0, Math.min(slides.length - 1, Math.round(deck.scrollLeft / deck.clientWidth)));
}

function moveSlide(deck: HTMLElement, direction: number) {
  const index = slideIndex(deck);
  const next = Math.max(0, Math.min(slides.length - 1, index + direction));
  if (next !== index) deck.scrollTo({ left: next * deck.clientWidth });
}

const Index = () => {
  const deckRef = useRef<HTMLElement>(null);
  const followHashRef = useRef(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;

    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';

    const settle = () => {
      if (!followHashRef.current) return;
      const index = alignPortfolioToHash(deck);
      if (index != null) setActiveSlide(index);
    };

    const releaseHash = () => {
      followHashRef.current = false;
    };

    const onHashChange = () => {
      followHashRef.current = true;
      settle();
    };

    // Images and embeds load after the first paint. Keep the hashed slide in place until the visitor moves.
    const onMediaLoad = (event: Event) => {
      if (event.target instanceof Element && deck.contains(event.target)) settle();
    };

    const onPointer = (event: Event) => {
      if (event.isTrusted) releaseHash();
    };

    settle();
    requestAnimationFrame(() => {
      settle();
      requestAnimationFrame(settle);
    });
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('load', settle);
    window.addEventListener('pageshow', settle);
    deck.addEventListener('load', onMediaLoad, true);
    deck.addEventListener('pointerdown', onPointer);
    deck.addEventListener('touchstart', onPointer, { passive: true });
    // ResizeObserver runs after layout and fires once on observe(), so the first slide read
    // happens there instead of forcing a synchronous layout while the page is still loading.
    const resizeObserver = new ResizeObserver(() => {
      updateSlide();
      settle();
    });
    resizeObserver.observe(deck);

    let lastWheelTime = -Infinity;
    let wheelDistance = 0;
    let wheelMoved = false;

    const handleWheel = (event: WheelEvent) => {
      if (event.isTrusted) releaseHash();
      if (
        event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)
      ) return;

      const slide = (event.target as Element).closest<HTMLElement>('.portfolio-slide');
      if (slide && slide.scrollHeight - slide.clientHeight > 1) return;

      event.preventDefault();
      // Move once per wheel gesture so the trackpad's tail cannot skip slides.
      if (event.timeStamp - lastWheelTime > 180) {
        wheelDistance = 0;
        wheelMoved = false;
      }
      lastWheelTime = event.timeStamp;
      if (wheelMoved) return;

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? deck.clientHeight : 1;
      wheelDistance += event.deltaY * unit;
      if (Math.abs(wheelDistance) >= 24) {
        moveSlide(deck, Math.sign(wheelDistance));
        wheelMoved = true;
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.isTrusted && (event.key === 'Tab' || event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        releaseHash();
      }
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      const target = event.target as HTMLElement;
      if (target.isContentEditable || target.closest('input, textarea, select, [role="dialog"], [role="menu"], [role="slider"]')) return;

      event.preventDefault();
      if (!event.repeat) moveSlide(deck, event.key === 'ArrowRight' ? 1 : -1);
    };

    const updateSlide = () => {
      const index = slideIndex(deck);
      if (Math.abs(deck.scrollLeft - index * deck.clientWidth) < 1) setActiveSlide(index);
    };
    deck.addEventListener('scroll', updateSlide, { passive: true });
    deck.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKey, true);
    return () => {
      history.scrollRestoration = previousRestoration;
      resizeObserver.disconnect();
      deck.removeEventListener('scroll', updateSlide);
      deck.removeEventListener('wheel', handleWheel);
      deck.removeEventListener('load', onMediaLoad, true);
      deck.removeEventListener('pointerdown', onPointer);
      deck.removeEventListener('touchstart', onPointer);
      window.removeEventListener('keydown', handleKey, true);
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('load', settle);
      window.removeEventListener('pageshow', settle);
    };
  }, []);

  return (
    <div className="portfolio-layout">
      <Header />
      <main ref={deckRef} className="portfolio-deck" aria-label="Portfolio slides">
        {slides.map(({ title, content }, index) => (
          <div
            key={title}
            className={title === 'Introduction' ? 'portfolio-slide flex flex-col' : 'portfolio-slide'}
            role="region"
            aria-label={title}
            tabIndex={0}
            onFocus={(event) => {
              const deck = deckRef.current;
              if (!deck) return;
              if (followHashRef.current) {
                const id = hashIdFromLocation();
                const hashed = id ? document.getElementById(id)?.closest('.portfolio-slide') : null;
                if (hashed && hashed !== event.currentTarget) return;
              }
              const left = index * deck.clientWidth;
              if (Math.abs(deck.scrollLeft - left) >= 1) {
                deck.style.scrollSnapType = 'none';
                deck.scrollLeft = left;
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => {
                    if (deck.style.scrollSnapType === 'none') deck.style.scrollSnapType = '';
                  });
                });
              }
              setActiveSlide(index);
            }}
          >
            {typeof content === 'function' ? content(activeSlide === index) : content}
          </div>
        ))}
      </main>
      <nav aria-label="Slide navigation" className="portfolio-controls flex items-center justify-center gap-3 border-t bg-background px-2 pt-1 text-sm sm:gap-5">
        <Button type="button" variant="ghost" size="icon" aria-label="Previous slide" aria-disabled={!activeSlide}
          className="aria-disabled:opacity-40" onClick={() => {
            followHashRef.current = false;
            if (deckRef.current) moveSlide(deckRef.current, -1);
          }}>
          <ArrowLeft aria-hidden="true" />
        </Button>
        <span aria-live="polite" aria-atomic="true" className="w-44 text-center">
          {activeSlide + 1} / {slides.length} · {slides[activeSlide].title}
        </span>
        <Button type="button" variant="ghost" size="icon" aria-label="Next slide" aria-disabled={activeSlide === slides.length - 1}
          className="aria-disabled:opacity-40" onClick={() => {
            followHashRef.current = false;
            if (deckRef.current) moveSlide(deckRef.current, 1);
          }}>
          <ArrowRight aria-hidden="true" />
        </Button>
      </nav>
    </div>
  );
};

export default Index;
