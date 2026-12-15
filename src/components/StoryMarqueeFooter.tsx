import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { DRINKS } from '../data/drinks';

gsap.registerPlugin(ScrollTrigger);

interface StoryMarqueeFooterProps {
  onSelectDrinkAndScroll: (index: number) => void;
  onScrollTop: () => void;
}

const QUOTE_TEXT =
  "A drink is more than a recipe. It's a moment, a ritual, a little escape.";

export const StoryMarqueeFooter: React.FC<StoryMarqueeFooterProps> = ({
  onSelectDrinkAndScroll,
  onScrollTop,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Smooth continuous GSAP marquee with scroll-velocity acceleration
      if (marqueeTrackRef.current) {
        const track = marqueeTrackRef.current;
        const tween = gsap.to(track, {
          xPercent: -50,
          duration: 24,
          repeat: -1,
          ease: 'none',
        });

        ScrollTrigger.create({
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const vel = Math.min(3.5, Math.abs(self.getVelocity()) / 400);
            gsap.to(tween, {
              timeScale: 1 + vel,
              duration: 0.35,
              overwrite: true,
            });
          },
        });
      }

      // Word-by-word scrubbed illumination for the philosophy quote (matches Frame 00:08)
      const words = gsap.utils.toArray<HTMLElement>('.quote-word');
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: 'none',
            scrollTrigger: {
              trigger: '.story-quote-wrap',
              start: 'top 80%',
              end: 'bottom 88%',
              scrub: 0.5,
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const marqueeFlavors = [
    { label: 'MATCHA', color: '#9CE368', outlined: false },
    { label: 'CARAMEL', color: '#F5B963', outlined: true },
    { label: 'STRAWBERRY', color: '#FF8FB1', outlined: false },
    { label: 'TROPICAL', color: '#F8C646', outlined: true },
    { label: 'BERRY', color: '#C5B3FA', outlined: false },
    { label: 'MOCHA', color: '#D9B69A', outlined: true },
  ];

  const quoteWords = QUOTE_TEXT.split(' ');

  return (
    <div id="story" ref={containerRef} className="bg-[#121214] text-white overflow-hidden">
      {/* Top Band: Colored Flavor Origin Banner Cards (matching top of Frame 00:08) */}
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 pt-14 pb-12">
        <div className="flex items-center justify-between mb-6">
          <span className="font-mono-tech text-[10px] font-bold tracking-[0.24em] uppercase text-white/45">
            CRAFT &amp; ORIGIN NOTES
          </span>
          <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-white/40">
            06 SINGLE-BATCH FORMULAS
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          {DRINKS.map((drink, idx) => {
            const swatch = drink.theme.isLight
              ? drink.theme.thumbRing
              : drink.theme.accent;
            return (
              <button
                key={drink.id}
                onClick={() => onSelectDrinkAndScroll(idx)}
                className="group relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.04] p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/30 cursor-pointer"
              >
                <div
                  className="mb-3 flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase"
                  style={{ backgroundColor: swatch, color: '#141210' }}
                >
                  <span>{drink.watermark}</span>
                  <span className="font-mono-tech">{drink.index}</span>
                </div>
                <p className="text-[12px] font-medium text-white/85 leading-snug mb-1">
                  {drink.notes.origin}
                </p>
                <p className="text-[11px] text-white/50 mb-3">
                  {drink.notes.sweetnessNote}
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((dot) => (
                    <span
                      key={dot}
                      className="h-1 flex-1 rounded-full"
                      style={{
                        backgroundColor:
                          dot <= drink.notes.intensity
                            ? swatch
                            : 'rgba(255,255,255,0.12)',
                      }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Middle Band: Color-Coded Kinetic Marquee (matching Frame 00:08) */}
      <div className="relative border-y border-white/10 py-8 sm:py-12 select-none overflow-hidden">
        <div ref={marqueeTrackRef} className="flex w-max items-center">
          {[0, 1].map((loop) => (
            <div key={loop} className="flex items-center shrink-0">
              {marqueeFlavors.map((item) => (
                <React.Fragment key={`${loop}-${item.label}`}>
                  <span
                    className="font-display-anton text-[72px] sm:text-[108px] md:text-[136px] leading-none tracking-[0.02em] uppercase transition-all duration-300 px-6"
                    style={
                      item.outlined
                        ? {
                            WebkitTextStroke: `2px ${item.color}66`,
                            color: 'transparent',
                          }
                        : {
                            color: item.color,
                            opacity: 0.9,
                          }
                    }
                  >
                    {item.label}
                  </span>
                  <span
                    className="text-2xl sm:text-4xl px-2"
                    style={{ color: item.color }}
                  >
                    ✦
                  </span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Lower Band: Word-by-Word Scroll-Scrubbed Philosophy Quote */}
      <div className="story-quote-wrap mx-auto max-w-[920px] px-6 py-24 md:py-32 text-center">
        <span className="block font-mono-tech text-[10.5px] font-bold tracking-[0.26em] uppercase text-white/45 mb-6">
          OUR THEORY
        </span>
        <blockquote className="font-serif-editorial text-3xl sm:text-5xl md:text-[54px] font-medium leading-[1.18] tracking-[-0.01em] text-white mb-7">
          &ldquo;
          {quoteWords.map((word, idx) => (
            <span key={idx} className="quote-word inline-block mr-[0.25em]">
              {word}
            </span>
          ))}
          &rdquo;
        </blockquote>
        <p className="mx-auto max-w-[540px] text-[13.5px] leading-[1.7] text-white/55 mb-10">
          Every Sip Theory beverage is cold-crafted in small batches using
          ceremonial first-harvest matcha, single-origin espresso, sun-ripened
          fruit purees, and house-whipped cloud foams.
        </p>
        <button
          onClick={onScrollTop}
          className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-[11px] font-bold tracking-[0.2em] uppercase text-white transition-all hover:bg-white hover:text-[#121214] cursor-pointer"
        >
          <span>BACK TO TASTING BAR</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col sm:flex-row items-center justify-between gap-4 px-6 py-7 md:px-12 text-[11px] text-white/45">
          <div className="flex items-center gap-3">
            <span className="font-bold tracking-[0.22em] uppercase text-white/85">
              SIP THEORY
            </span>
            <span>·</span>
            <span>Cold-Crafted Beverage Studio</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Open Daily 7:30 AM – 8:00 PM</span>
            <span className="hidden sm:inline">·</span>
            <span>© 2026 SIP THEORY</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
