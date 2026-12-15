import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Plus, Check, SlidersHorizontal } from 'lucide-react';
import { DRINKS, DrinkSpec, SIZE_OPTIONS } from '../data/drinks';
import { CartCustomization } from './HeroCarousel';

gsap.registerPlugin(ScrollTrigger);

interface MenuSectionProps {
  onCustomizeDrink: (index: number) => void;
  onQuickAdd: (item: CartCustomization) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  onCustomizeDrink,
  onQuickAdd,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackWrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    // Header & cards entrance
    const ctx = gsap.context(() => {
      gsap.from('.menu-reveal', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });

      // Desktop pinned horizontal scroll scrub (matches frames 00:06 -> 00:07)
      mm.add('(min-width: 1024px)', () => {
        const track = trackRef.current;
        const wrapper = trackWrapperRef.current;
        if (!track || !wrapper) return;

        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - wrapper.clientWidth + 48);

        if (getScrollDistance() <= 0) return;

        const horizontalTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            pin: true,
            scrub: 0.85,
            start: 'top top',
            end: () => `+=${getScrollDistance()}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Subtle counter-parallax on card floating ingredients during horizontal scrub
        gsap.utils.toArray<HTMLElement>('.menu-card-float').forEach((el) => {
          gsap.to(el, {
            x: -24,
            rotation: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              containerAnimation: horizontalTween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          });
        });
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const scrollTrack = (dir: -1 | 1) => {
    // If desktop pinned, nudge page scroll smoothly; otherwise scroll container horizontally
    if (window.innerWidth >= 1024) {
      window.scrollBy({ top: dir * 360, behavior: 'smooth' });
    } else if (trackWrapperRef.current) {
      trackWrapperRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
    }
  };

  const handleQuickAdd = (drink: DrinkSpec) => {
    onQuickAdd({
      drink,
      size: SIZE_OPTIONS[1],
      milk: drink.milkOptions[0],
      sweetness: '100%',
      ice: 'Regular',
      unitPrice: Number((drink.basePrice + SIZE_OPTIONS[1].upcharge).toFixed(2)),
    });
    setAddedId(drink.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="relative w-full min-h-screen bg-[#F6F2EC] text-[#1A1512] pt-20 pb-14 md:pt-24 md:pb-16 flex flex-col justify-center overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12">
        {/* Header Row matching THE MENU stacked layout */}
        <div className="menu-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div>
            <span className="block font-mono-tech text-[10.5px] font-bold tracking-[0.24em] uppercase text-[#1A1512]/50 mb-2.5">
              SIGNATURE COLLECTION
            </span>
            <h2 className="font-display-anton text-[64px] sm:text-[80px] md:text-[92px] leading-[0.86] tracking-[-0.02em] uppercase text-[#1A1512]">
              THE
              <br />
              MENU
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-6 md:max-w-[440px]">
            <p className="text-[13.5px] leading-[1.6] text-[#1A1512]/70">
              Six cold-crafted rituals blended fresh to order. Scroll to glide
              across every flavor or pick one to customize.
            </p>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => scrollTrack(-1)}
                aria-label="Scroll menu left"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1A1512]/15 bg-white/70 text-[#1A1512] transition-all hover:bg-[#1A1512] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollTrack(1)}
                aria-label="Scroll menu right"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#1A1512]/15 bg-white/70 text-[#1A1512] transition-all hover:bg-[#1A1512] hover:text-white cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Card Track (scroll-pinned on desktop, swipeable on mobile) */}
      <div
        ref={trackWrapperRef}
        className="menu-reveal no-scrollbar w-full overflow-x-auto lg:overflow-visible px-6 md:px-12 pb-4"
      >
        <div ref={trackRef} className="flex w-max gap-6">
          {DRINKS.map((drink, idx) => {
            const isLight = drink.theme.isLight;
            const isAdded = addedId === drink.id;
            return (
              <article
                key={drink.id}
                className={`group relative flex-shrink-0 w-[305px] sm:w-[355px] md:w-[390px] rounded-[28px] p-6 sm:p-7 flex flex-col justify-between overflow-hidden transition-transform duration-500 hover:-translate-y-1.5 shadow-[0_22px_54px_rgba(20,16,12,0.14)] ${
                  isLight ? 'text-[#1D1610]' : 'text-white'
                }`}
                style={{ background: drink.theme.cardBg, minHeight: '490px' }}
              >
                {/* Subtle card watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 font-display-anton text-[86px] leading-none uppercase whitespace-nowrap select-none"
                  style={{ color: drink.theme.watermarkColor }}
                >
                  {drink.watermark}
                </span>

                {/* Top row badge */}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] opacity-75">
                    {drink.index}
                  </span>
                  <span
                    className="rounded-full px-3 py-1 text-[9px] font-bold tracking-[0.16em] uppercase"
                    style={{
                      backgroundColor: drink.theme.pillBg,
                      color: drink.theme.pillText,
                    }}
                  >
                    {drink.category.split(' ')[0]}
                  </span>
                </div>

                {/* Cup + Floating accent ice/ingredient */}
                <div className="relative z-10 my-3 flex h-[235px] items-center justify-center">
                  {drink.particles[0] && (
                    <img
                      src={drink.particles[0].src}
                      alt=""
                      draggable={false}
                      className="menu-card-float pointer-events-none absolute left-4 top-4 w-14 h-auto object-contain opacity-95 transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-6 drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]"
                    />
                  )}
                  {drink.particles[1] && (
                    <img
                      src={drink.particles[1].src}
                      alt=""
                      draggable={false}
                      className="menu-card-float pointer-events-none absolute right-3 bottom-3 w-16 h-auto object-contain opacity-95 transition-transform duration-500 group-hover:translate-y-1.5 group-hover:rotate-6 drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]"
                    />
                  )}
                  <img
                    src={drink.cupImage}
                    alt={drink.name}
                    draggable={false}
                    className="relative z-10 h-[225px] w-auto object-contain transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-2 drop-shadow-[0_24px_34px_rgba(0,0,0,0.38)]"
                  />
                </div>

                {/* Bottom Drink Details */}
                <div className="relative z-10">
                  <h3 className="font-serif-editorial text-3xl sm:text-[34px] font-semibold leading-tight mb-1.5">
                    {drink.name}
                  </h3>
                  <p className="text-[12.5px] leading-[1.55] opacity-80 line-clamp-2 mb-5">
                    {drink.description}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-current/15">
                    <span className="font-serif-editorial text-2xl font-bold">
                      ${drink.basePrice.toFixed(2)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onCustomizeDrink(idx)}
                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[10px] font-bold tracking-[0.14em] uppercase transition-all cursor-pointer border ${
                          isLight
                            ? 'border-[#1D1610]/20 hover:bg-[#1D1610]/10'
                            : 'border-white/25 hover:bg-white/15'
                        }`}
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        <span>Customize</span>
                      </button>

                      <button
                        onClick={() => handleQuickAdd(drink)}
                        className="flex items-center gap-1 rounded-full px-3.5 py-2 text-[10px] font-bold tracking-[0.14em] uppercase transition-transform hover:scale-105 cursor-pointer"
                        style={{
                          backgroundColor: drink.theme.accent,
                          color: drink.theme.accentText,
                        }}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
