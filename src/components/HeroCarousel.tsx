import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { ArrowLeft, ArrowRight, RotateCcw, Plus, Minus, Check, Play, Pause } from 'lucide-react';
import {
  DRINKS,
  DrinkSpec,
  EXTRAS_OPTIONS,
  ICE_OPTIONS,
  SIZE_OPTIONS,
  SWEETNESS_OPTIONS,
} from '../data/drinks';

gsap.registerPlugin(Draggable);

export interface CartCustomization {
  drink: DrinkSpec;
  size: (typeof SIZE_OPTIONS)[number];
  milk: { id: string; label: string; upcharge: number };
  sweetness: (typeof SWEETNESS_OPTIONS)[number];
  ice: (typeof ICE_OPTIONS)[number];
  unitPrice: number;
}

interface HeroCarouselProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onAddToBag: (item: CartCustomization) => void;
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({
  activeIndex,
  onSelectIndex,
  onAddToBag,
}) => {
  const drink = DRINKS[activeIndex];
  const [outgoingIndex, setOutgoingIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Live drag peek state so swiping physically reveals the next/prev theme curtain
  const [dragPeekIndex, setDragPeekIndex] = useState<number | null>(null);
  const [dragDir, setDragDir] = useState<1 | -1>(1);

  // Customization state matching MAKE IT YOURS card in sip_01..sip_04
  const [sizeId, setSizeId] = useState<'small' | 'regular' | 'large'>('regular');
  const [milkId, setMilkId] = useState<string>(drink.milkOptions[0].id);
  const [sweetness, setSweetness] = useState<(typeof SWEETNESS_OPTIONS)[number]>('100%');
  const [ice, setIce] = useState<(typeof ICE_OPTIONS)[number]>('Regular');
  const [extrasIds, setExtrasIds] = useState<string[]>([]);
  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);

  useEffect(() => {
    setMilkId(drink.milkOptions[0].id);
    setExtrasIds([]);
    setQty(1);
  }, [drink.id]);

  const selectedSize = SIZE_OPTIONS.find((s) => s.id === sizeId) ?? SIZE_OPTIONS[1];
  const selectedMilk =
    drink.milkOptions.find((m) => m.id === milkId) ?? drink.milkOptions[0];
  const extrasTotal = EXTRAS_OPTIONS.filter((e) => extrasIds.includes(e.id)).reduce(
    (s, e) => s + e.price,
    0
  );
  const unitPrice = Number(
    (drink.basePrice + selectedSize.upcharge + selectedMilk.upcharge + extrasTotal).toFixed(2)
  );

  // Refs for GSAP
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragProxyRef = useRef<HTMLDivElement>(null);
  const activeCupWrapRef = useRef<HTMLDivElement>(null);
  const outgoingCupWrapRef = useRef<HTMLDivElement>(null);
  const activeParticlesRef = useRef<HTMLDivElement>(null);
  const outgoingParticlesRef = useRef<HTMLDivElement>(null);
  const leftTextRef = useRef<HTMLDivElement>(null);
  const buildCardRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const incomingBgRef = useRef<HTMLDivElement>(null);
  const dragCurtainRef = useRef<HTMLDivElement>(null);
  const dragPeekCupRef = useRef<HTMLDivElement>(null);

  const prevIndexRef = useRef<number>(activeIndex);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (!autoPlay) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      if (!isTransitioning) triggerSwitch(activeIndex + 1, false);
    }, 4400);
    return () => window.clearInterval(t);
  }, [autoPlay, activeIndex, isTransitioning]);

  const triggerSwitch = (targetIdx: number, isUser = true) => {
    const normalized = (targetIdx + DRINKS.length) % DRINKS.length;
    if (normalized === activeIndex || isTransitioning) return;
    if (isUser) setAutoPlay(false);

    let dir: 1 | -1 = normalized > activeIndex ? 1 : -1;
    if (activeIndex === DRINKS.length - 1 && normalized === 0) dir = 1;
    if (activeIndex === 0 && normalized === DRINKS.length - 1) dir = -1;

    setDragPeekIndex(null);
    setDirection(dir);
    setOutgoingIndex(activeIndex);
    setIsTransitioning(true);
    onSelectIndex(normalized);
  };

  // Initial mount entrance choreography
  useEffect(() => {
    if (didMountRef.current) return;
    didMountRef.current = true;

    const ctx = gsap.context(() => {
      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { scale: 1.08, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' }
        );
      }
      if (activeCupWrapRef.current) {
        gsap.fromTo(
          activeCupWrapRef.current,
          { y: 55, scale: 0.9, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'back.out(1.2)' }
        );
      }
      if (activeParticlesRef.current) {
        const items = activeParticlesRef.current.querySelectorAll('.particle-node');
        gsap.fromTo(
          items,
          { scale: 0.4, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.8,
            stagger: 0.06,
            delay: 0.18,
            ease: 'back.out(1.4)',
          }
        );
      }
      if (leftTextRef.current) {
        const children = leftTextRef.current.querySelectorAll('.stagger-copy');
        gsap.fromTo(
          children,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.06, delay: 0.12, ease: 'power3.out' }
        );
      }
      if (buildCardRef.current) {
        gsap.fromTo(
          buildCardRef.current,
          { x: 36, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.75, delay: 0.2, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Keyboard arrow navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') triggerSwitch(activeIndex + 1);
      if (e.key === 'ArrowLeft') triggerSwitch(activeIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, isTransitioning]);

  // GSAP Draggable on hero stage: live curtain peek + cup tilt + scatter preview
  useEffect(() => {
    if (!sectionRef.current || !dragProxyRef.current) return;

    let startX = 0;
    let currentDragDir: 1 | -1 = 1;

    const draggable = Draggable.create(dragProxyRef.current, {
      type: 'x',
      trigger: sectionRef.current,
      allowNativeTouchScrolling: true,
      dragClickables: false,
      onPress() {
        startX = this.x;
      },
      onDrag() {
        if (isTransitioning) return;
        const dx = this.x - startX;
        const dir: 1 | -1 = dx <= 0 ? 1 : -1;
        const peekIdx = (activeIndex + dir + DRINKS.length) % DRINKS.length;

        if (Math.abs(dx) > 6) {
          currentDragDir = dir;
          setDragDir(dir);
          setDragPeekIndex(peekIdx);
        }

        const progress = Math.min(1, Math.abs(dx) / 340);

        // Current cup tilts and moves with drag
        if (activeCupWrapRef.current) {
          gsap.set(activeCupWrapRef.current, {
            x: dx * 0.72,
            rotation: dx * 0.042,
            scale: 1 - progress * 0.08,
          });
        }

        // Current particles scatter proportionally during drag
        if (activeParticlesRef.current) {
          const items = activeParticlesRef.current.querySelectorAll('.particle-node');
          items.forEach((el) => {
            const sx = Number((el as HTMLElement).dataset.sx || 0);
            const sy = Number((el as HTMLElement).dataset.sy || 0);
            gsap.set(el, {
              x: dx * 0.85 + sx * progress * 0.45,
              y: sy * progress * 0.45,
              rotation: dx * 0.08,
              opacity: 1 - progress * 0.45,
            });
          });
        }

        // Incoming background curtain peeks & wipes in from edge!
        if (dragCurtainRef.current) {
          const offsetPercent = dir === 1 ? 100 - progress * 58 : -100 + progress * 58;
          gsap.set(dragCurtainRef.current, {
            xPercent: offsetPercent,
            borderRadius: `${Math.round((1 - progress) * 44)}px`,
          });
        }

        if (dragPeekCupRef.current) {
          gsap.set(dragPeekCupRef.current, {
            x: dir * (1 - progress) * 200,
            rotation: dir * (1 - progress) * 10,
            opacity: Math.min(1, progress * 1.4),
          });
        }
      },
      onRelease() {
        const dx = this.x - startX;
        gsap.set(dragProxyRef.current, { x: 0 });
        if (Math.abs(dx) > 75 && !isTransitioning) {
          const target = (activeIndex + currentDragDir + DRINKS.length) % DRINKS.length;
          triggerSwitch(target);
        } else {
          // Spring back smoothly
          setDragPeekIndex(null);
          if (activeCupWrapRef.current) {
            gsap.to(activeCupWrapRef.current, {
              x: 0,
              rotation: 0,
              scale: 1,
              duration: 0.5,
              ease: 'elastic.out(1, 0.65)',
            });
          }
          if (activeParticlesRef.current) {
            const items = activeParticlesRef.current.querySelectorAll('.particle-node');
            gsap.to(items, {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.5,
              ease: 'power3.out',
            });
          }
        }
      },
    });

    return () => {
      draggable.forEach((d) => d.kill());
    };
  }, [activeIndex, isTransitioning]);

  // Full Physical Curtain Wipe + Tilt + Scatter Transition Choreography
  useLayoutEffect(() => {
    if (prevIndexRef.current === activeIndex) return;
    prevIndexRef.current = activeIndex;

    const dir = direction;
    const ctx = gsap.context(() => {
      // 1. Incoming FULL-BLEED background curtain wipes across from right (xPercent: 100 -> 0)
      if (incomingBgRef.current) {
        gsap.fromTo(
          incomingBgRef.current,
          {
            xPercent: dir * 100,
            borderRadius: dir === 1 ? '44px 0 0 44px' : '0 44px 44px 0',
            boxShadow: '-30px 0 80px rgba(0,0,0,0.45)',
          },
          {
            xPercent: 0,
            borderRadius: '0px',
            boxShadow: '0px 0px 0px rgba(0,0,0,0)',
            duration: 0.82,
            ease: 'power3.inOut',
          }
        );
      }

      // 2. Outgoing cup tilts sharply and moves left (matching Frame 00:02)
      if (outgoingCupWrapRef.current) {
        gsap.fromTo(
          outgoingCupWrapRef.current,
          { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 },
          {
            x: -dir * 480,
            y: 26,
            rotation: -dir * 14,
            scale: 0.86,
            opacity: 0,
            duration: 0.68,
            ease: 'power3.inOut',
          }
        );
      }

      // 3. Outgoing particles explode/scatter simultaneously
      if (outgoingParticlesRef.current) {
        const items = outgoingParticlesRef.current.querySelectorAll('.particle-node');
        items.forEach((el) => {
          const sx = Number((el as HTMLElement).dataset.sx || 0);
          const sy = Number((el as HTMLElement).dataset.sy || 0);
          gsap.to(el, {
            x: sx - dir * 220,
            y: sy * 1.15,
            rotation: dir * -55,
            scale: 0.65,
            opacity: 0,
            duration: 0.62,
            ease: 'power2.in',
          });
        });
      }

      // 4. Incoming cup glides in from the right edge with counter-tilt & elastic settle
      if (activeCupWrapRef.current) {
        gsap.fromTo(
          activeCupWrapRef.current,
          { x: dir * 500, y: 18, rotation: dir * 13, scale: 0.88, opacity: 0 },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.82,
            delay: 0.08,
            ease: 'back.out(1.08)',
            onComplete: () => {
              setOutgoingIndex(null);
              setIsTransitioning(false);
            },
          }
        );
      }

      // 5. Incoming ingredient particles fly in and settle into their orbits
      if (activeParticlesRef.current) {
        const items = activeParticlesRef.current.querySelectorAll('.particle-node');
        items.forEach((el, idx) => {
          const sx = Number((el as HTMLElement).dataset.sx || 0);
          const sy = Number((el as HTMLElement).dataset.sy || 0);
          gsap.fromTo(
            el,
            {
              x: sx * 0.9 + dir * 320,
              y: sy * 0.8,
              scale: 0.45,
              opacity: 0,
              rotation: dir * 42,
            },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              rotation: 0,
              duration: 0.85,
              delay: 0.14 + idx * 0.04,
              ease: 'back.out(1.3)',
            }
          );
        });
      }

      // 6. Staggered editorial copy entrance (starts once curtain crosses left side)
      if (leftTextRef.current) {
        const children = leftTextRef.current.querySelectorAll('.stagger-copy');
        gsap.fromTo(
          children,
          { x: dir * 44, y: 12, opacity: 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.045,
            delay: 0.36,
            ease: 'power3.out',
          }
        );
      }

      // 7. Giant watermark shifts smoothly with parallax lag
      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { x: dir * 240, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.88, delay: 0.06, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex, direction]);

  // Ambient floating loops & mouse-move 3D parallax
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (activeCupWrapRef.current) {
        gsap.to('.active-cup-float', {
          y: -12,
          rotation: 1.4,
          duration: 3.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      gsap.utils.toArray<HTMLElement>('.active-particle-float').forEach((node) => {
        const amp = Number(node.dataset.floaty || 12);
        const dur = Number(node.dataset.floatdur || 3.5);
        gsap.to(node, {
          y: -amp,
          rotation: '+=5',
          duration: dur,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });
    }, sectionRef);

    const handleMouseMove = (e: MouseEvent) => {
      if (!sectionRef.current || isTransitioning || dragPeekIndex !== null) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      gsap.to('.active-cup-parallax', {
        x: nx * 20,
        y: ny * 15,
        rotationY: nx * 7,
        rotationX: -ny * 5,
        duration: 0.65,
        ease: 'power2.out',
      });

      gsap.utils.toArray<HTMLElement>('.active-particle-parallax').forEach((el) => {
        const depth = Number(el.dataset.depth || 1.2);
        gsap.to(el, {
          x: nx * 40 * depth,
          y: ny * 28 * depth,
          duration: 0.75,
          ease: 'power2.out',
        });
      });

      if (watermarkRef.current) {
        gsap.to(watermarkRef.current, {
          x: -nx * 30,
          y: -ny * 16,
          duration: 1.0,
          ease: 'power2.out',
        });
      }
    };

    const el = sectionRef.current;
    el?.addEventListener('mousemove', handleMouseMove);
    return () => {
      el?.removeEventListener('mousemove', handleMouseMove);
      ctx.revert();
    };
  }, [activeIndex, isTransitioning, dragPeekIndex]);

  const handleReset = () => {
    setSizeId('regular');
    setMilkId(drink.milkOptions[0].id);
    setSweetness('100%');
    setIce('Regular');
    setExtrasIds([]);
    setQty(1);
  };

  const toggleExtra = (id: string) => {
    setExtrasIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      onAddToBag({
        drink,
        size: selectedSize,
        milk: selectedMilk,
        sweetness,
        ice,
        unitPrice,
      });
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const outgoingDrink = outgoingIndex !== null ? DRINKS[outgoingIndex] : null;
  const peekDrink = dragPeekIndex !== null ? DRINKS[dragPeekIndex] : null;
  const isLight = drink.theme.isLight;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={`relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-20 pb-6 transition-colors duration-500 ${
        isLight ? 'text-[#1D1610]' : 'text-white'
      }`}
    >
      {/* Outgoing Theme Background (stays visible underneath while new curtain wipes across) */}
      {outgoingDrink && (
        <div
          className="absolute inset-0 z-0"
          style={{ background: outgoingDrink.theme.bgGradient }}
        />
      )}

      {/* Active Dynamic Theme Background Curtain */}
      <div
        ref={incomingBgRef}
        className="absolute inset-0 z-0 overflow-hidden"
        style={{ background: drink.theme.bgGradient }}
      />

      {/* Live Drag Peek Curtain (appears during horizontal drag before release!) */}
      {peekDrink && (
        <div
          ref={dragCurtainRef}
          className="pointer-events-none absolute inset-0 z-[15] overflow-hidden shadow-[-30px_0_70px_rgba(0,0,0,0.45)]"
          style={{
            background: peekDrink.theme.bgGradient,
            transform: `translateX(${dragDir === 1 ? '100%' : '-100%'})`,
          }}
        >
          <div className="flex h-full w-full items-center justify-center">
            <span
              className="font-display-anton uppercase leading-none text-[30vw] opacity-60 select-none"
              style={{ color: peekDrink.theme.watermarkColor }}
            >
              {peekDrink.watermark}
            </span>
          </div>
          <div
            ref={dragPeekCupRef}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              src={peekDrink.cupImage}
              alt=""
              className="h-[460px] lg:h-[550px] w-auto object-contain drop-shadow-[0_34px_50px_rgba(0,0,0,0.45)]"
            />
          </div>
        </div>
      )}

      {/* Ambient radial spotlight behind center cup */}
      <div
        className="pointer-events-none absolute left-1/2 top-[48%] z-[1] h-[580px] w-[580px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[100px] transition-colors duration-700"
        style={{ background: drink.theme.radialGlow }}
      />

      {/* Cinematic Blurred Foreground Edge Bokeh matching sip_01, sip_02, sip_04, sip_06 */}
      <div className="pointer-events-none hidden xl:block absolute inset-0 z-[25] overflow-hidden" aria-hidden="true">
        {drink.particles[0] && (
          <img
            src={drink.particles[0].src}
            alt=""
            className="absolute -bottom-6 left-[8%] w-36 h-auto object-contain rotate-[-24deg] blur-[3.5px] opacity-85"
          />
        )}
        {drink.particles[1] && (
          <img
            src={drink.particles[1].src}
            alt=""
            className="absolute -bottom-8 right-[6%] w-32 h-auto object-contain rotate-[28deg] blur-[3px] opacity-85"
          />
        )}
      </div>

      {/* Diagonal Glossy Liquid Splash Wave Sweeping Behind Center Cup matching 00:00-00:04 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3] flex items-center justify-center overflow-hidden"
      >
        <svg viewBox="0 0 1200 720" className="h-[88%] w-[88%] max-w-[1180px] opacity-55">
          <defs>
            <linearGradient id={`sip-wave-${drink.id}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={drink.theme.accent} stopOpacity="0.0" />
              <stop offset="28%" stopColor={drink.theme.accent} stopOpacity="0.48" />
              <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.34" />
              <stop offset="82%" stopColor={drink.theme.accent} stopOpacity="0.28" />
              <stop offset="100%" stopColor={drink.theme.accent} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path
            d="M 110,610 C 260,550 385,375 565,335 C 745,295 845,455 1045,175"
            fill="none"
            stroke={`url(#sip-wave-${drink.id})`}
            strokeWidth="62"
            strokeLinecap="round"
          />
          <path
            d="M 160,520 C 310,480 435,280 610,370 C 785,460 885,220 1090,145"
            fill="none"
            stroke={`url(#sip-wave-${drink.id})`}
            strokeWidth="26"
            strokeLinecap="round"
            opacity="0.72"
          />
        </svg>
      </div>

      {/* MASSIVE Background Watermark Typography (matching video scale) */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center overflow-hidden select-none"
      >
        <span
          className="font-display-anton uppercase leading-[0.82] tracking-[-0.03em] whitespace-nowrap text-[32vw] lg:text-[29vw] transition-colors duration-700"
          style={{ color: drink.theme.watermarkColor }}
        >
          {drink.watermark}
        </span>
      </div>

      {/* Main 3-Column Hero Content */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-6 px-6 md:px-12 lg:grid-cols-[1.02fr_1.22fr_0.9fr] lg:gap-4">
        {/* LEFT COLUMN: Editorial Beverage Copy */}
        <div ref={leftTextRef} className="order-2 lg:order-1 flex flex-col items-start">
          <div className="stagger-copy flex items-center gap-3 mb-3">
            <span className="font-mono-tech text-[11px] font-bold tracking-[0.2em] opacity-65">
              {drink.index}
            </span>
            <span className="h-[1px] w-6 bg-current opacity-30" />
            <span className="text-[10px] font-semibold tracking-[0.22em] uppercase opacity-80">
              {drink.category}
            </span>
          </div>

          <h1 className="stagger-copy font-serif-editorial text-5xl sm:text-[54px] xl:text-[58px] font-semibold leading-[0.98] tracking-[-0.015em] mb-2">
            {drink.name}
          </h1>

          <p className="stagger-copy font-display-anton text-lg sm:text-xl tracking-[0.06em] uppercase opacity-95 mb-4">
            {drink.tagline}
          </p>

          <p className="stagger-copy max-w-[345px] text-[13.5px] leading-[1.6] opacity-85 mb-5">
            {drink.description}
          </p>

          {/* Clean Tracked Ingredient Tags matching Frame 00:00 */}
          <div className="stagger-copy flex flex-wrap items-center gap-x-3 gap-y-1.5 mb-6 text-[10px] font-bold tracking-[0.18em] uppercase opacity-75">
            {drink.ingredients.map((tag, idx) => (
              <React.Fragment key={tag}>
                <span>{tag}</span>
                {idx < drink.ingredients.length - 1 && (
                  <span className="opacity-45">·</span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Price Block */}
          <div className="stagger-copy flex flex-col">
            <span className="text-[9.5px] font-bold tracking-[0.24em] uppercase opacity-55 mb-0.5">
              FROM
            </span>
            <span className="font-serif-editorial text-4xl font-bold tracking-tight">
              ${drink.basePrice.toFixed(2)}
            </span>
          </div>
        </div>

        {/* CENTER COLUMN: Interactive Draggable Cup + Floating Ingredients */}
        <div
          ref={stageRef}
          className="order-1 lg:order-2 relative flex h-[430px] sm:h-[510px] lg:h-[580px] w-full items-center justify-center cursor-grab active:cursor-grabbing select-none"
        >
          <div ref={dragProxyRef} className="pointer-events-none absolute inset-0" />

          {/* Outgoing Beverage & Particles (tilting out left during transition) */}
          {outgoingDrink && (
            <>
              <div
                ref={outgoingParticlesRef}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {outgoingDrink.particles.map((p) => (
                  <div
                    key={`out-${outgoingDrink.id}-${p.id}`}
                    className="particle-node absolute"
                    data-sx={p.scatterX}
                    data-sy={p.scatterY}
                    style={{
                      left: '50%',
                      top: '50%',
                      marginLeft: `${p.x - p.size / 2}px`,
                      marginTop: `${p.y - p.size / 2}px`,
                      width: `${p.size}px`,
                      zIndex: p.zIndex,
                    }}
                  >
                    <img
                      src={p.src}
                      alt={p.alt}
                      draggable={false}
                      style={{ transform: `rotate(${p.rotate}deg)` }}
                      className="h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.35)]"
                    />
                  </div>
                ))}
              </div>
              <div
                ref={outgoingCupWrapRef}
                className="pointer-events-none absolute z-10 flex items-center justify-center"
              >
                <img
                  src={outgoingDrink.cupImage}
                  alt={outgoingDrink.name}
                  draggable={false}
                  className="h-[380px] sm:h-[460px] lg:h-[535px] w-auto object-contain drop-shadow-[0_32px_45px_rgba(0,0,0,0.42)]"
                />
              </div>
            </>
          )}

          {/* Active Floating Ingredients */}
          <div
            ref={activeParticlesRef}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {drink.particles.map((p) => (
              <div
                key={`active-${drink.id}-${p.id}`}
                className="particle-node absolute"
                data-sx={p.scatterX}
                data-sy={p.scatterY}
                style={{
                  left: '50%',
                  top: '50%',
                  marginLeft: `${p.x - p.size / 2}px`,
                  marginTop: `${p.y - p.size / 2}px`,
                  width: `${p.size}px`,
                  zIndex: p.zIndex,
                }}
              >
                <div className="active-particle-parallax" data-depth={p.depth}>
                  <div
                    className="active-particle-float"
                    data-floaty={p.floatY}
                    data-floatdur={p.floatDuration}
                    style={{ transform: `rotate(${p.rotate}deg)` }}
                  >
                    <img
                      src={p.src}
                      alt={p.alt}
                      draggable={false}
                      className="h-auto w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.34)]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 3D Liquid Swirl Ring Crown around Center Cup (matching sip_01..sip_06) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[9] flex items-center justify-center"
          >
            <img
              src={drink.swirlImage}
              alt=""
              draggable={false}
              className="w-[340px] sm:w-[410px] lg:w-[475px] h-auto object-contain opacity-92 rotate-[-5deg] drop-shadow-[0_24px_38px_rgba(0,0,0,0.34)]"
            />
          </div>

          {/* Active Hero Cup */}
          <div
            ref={activeCupWrapRef}
            className="pointer-events-none relative z-10 flex items-center justify-center"
            style={{ perspective: '900px' }}
          >
            <div className="active-cup-parallax">
              <div className="active-cup-float">
                <img
                  src={drink.cupImage}
                  alt={drink.name}
                  draggable={false}
                  className="h-[380px] sm:h-[465px] lg:h-[540px] w-auto object-contain -rotate-[4deg] drop-shadow-[0_36px_54px_rgba(0,0,0,0.46)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Exact MAKE IT YOURS Glassmorphism Configurator (sip_01, sip_02, sip_04) */}
        <div className="order-3 relative z-30 flex justify-center lg:justify-end">
          <div
            ref={buildCardRef}
            className={`w-full max-w-[345px] rounded-[24px] p-5 transition-all duration-500 ${
              isLight ? 'glass-panel-light' : 'glass-panel-dark'
            }`}
          >
            <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-current/12">
              <div className="flex items-center gap-2">
                <span className="text-[10.5px] font-bold tracking-[0.2em] uppercase">
                  MAKE IT YOURS
                </span>
                <button
                  onClick={handleReset}
                  title="Reset customization"
                  className="flex h-6 w-6 items-center justify-center rounded-full opacity-55 transition-all hover:opacity-100 hover:rotate-[-45deg] cursor-pointer"
                  aria-label="Reset options"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
              <span className="text-[9px] font-bold tracking-[0.18em] uppercase opacity-60">
                {drink.name}
              </span>
            </div>

            <div className="mb-3">
              <span className="block text-[8.5px] font-bold tracking-[0.2em] uppercase opacity-55 mb-1.5">
                SIZE
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SIZE_OPTIONS.map((opt) => {
                  const active = opt.id === sizeId;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setSizeId(opt.id)}
                      className={`flex items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[10.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                        active
                          ? 'border-transparent shadow-sm'
                          : isLight
                            ? 'border-[#1D1610]/12 bg-[#1D1610]/5 hover:bg-[#1D1610]/10'
                            : 'border-white/12 bg-white/6 hover:bg-white/12'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: drink.theme.accent,
                              color: drink.theme.accentText,
                            }
                          : undefined
                      }
                    >
                      <span className="font-bold">{opt.label}</span>
                      <span className="text-[9.5px] opacity-75">{opt.oz}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-3">
              <span className="block text-[8.5px] font-bold tracking-[0.2em] uppercase opacity-55 mb-1.5">
                {drink.milkLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {drink.milkOptions.map((opt) => {
                  const active = opt.id === milkId;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setMilkId(opt.id)}
                      className={`flex items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                        active
                          ? 'border-transparent shadow-sm'
                          : isLight
                            ? 'border-[#1D1610]/12 bg-[#1D1610]/5 hover:bg-[#1D1610]/10'
                            : 'border-white/12 bg-white/6 hover:bg-white/12'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: drink.theme.accent,
                              color: drink.theme.accentText,
                            }
                          : undefined
                      }
                    >
                      <span>{opt.label}</span>
                      {opt.upcharge > 0 && (
                        <span className="text-[9px] opacity-75">+${opt.upcharge.toFixed(2)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-3">
              <span className="block text-[8.5px] font-bold tracking-[0.2em] uppercase opacity-55 mb-1.5">
                ICE
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {ICE_OPTIONS.map((opt) => {
                  const active = opt === ice;
                  return (
                    <button
                      key={opt}
                      onClick={() => setIce(opt)}
                      className={`rounded-full py-1.5 text-[10.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                        active
                          ? 'border-transparent shadow-sm'
                          : isLight
                            ? 'border-[#1D1610]/12 bg-[#1D1610]/5 hover:bg-[#1D1610]/10'
                            : 'border-white/12 bg-white/6 hover:bg-white/12'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: drink.theme.accent,
                              color: drink.theme.accentText,
                            }
                          : undefined
                      }
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-3">
              <span className="block text-[8.5px] font-bold tracking-[0.2em] uppercase opacity-55 mb-1.5">
                SWEETNESS
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SWEETNESS_OPTIONS.map((opt) => {
                  const active = opt === sweetness;
                  return (
                    <button
                      key={opt}
                      onClick={() => setSweetness(opt)}
                      className={`rounded-full py-1.5 text-[10.5px] font-semibold transition-all duration-200 cursor-pointer border ${
                        active
                          ? 'border-transparent shadow-sm'
                          : isLight
                            ? 'border-[#1D1610]/12 bg-[#1D1610]/5 hover:bg-[#1D1610]/10'
                            : 'border-white/12 bg-white/6 hover:bg-white/12'
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: drink.theme.accent,
                              color: drink.theme.accentText,
                            }
                          : undefined
                      }
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-3.5">
              <span className="block text-[8.5px] font-bold tracking-[0.2em] uppercase opacity-55 mb-1.5">
                EXTRAS
              </span>
              <div className="space-y-1.5">
                {EXTRAS_OPTIONS.map((ext) => {
                  const checked = extrasIds.includes(ext.id);
                  return (
                    <button
                      key={ext.id}
                      onClick={() => toggleExtra(ext.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-[10.5px] transition-all cursor-pointer border ${
                        checked
                          ? isLight
                            ? 'border-[#1D1610]/35 bg-[#1D1610]/12'
                            : 'border-white/35 bg-white/14'
                          : isLight
                            ? 'border-[#1D1610]/10 bg-[#1D1610]/4 hover:bg-[#1D1610]/8'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-3.5 w-3.5 rounded-full border flex items-center justify-center ${
                            checked ? 'border-current' : 'border-current/40'
                          }`}
                        >
                          {checked && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                        </span>
                        <span>{ext.label}</span>
                      </span>
                      <span className="font-mono-tech text-[9.5px] opacity-75">
                        +${ext.price.toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div
                className={`flex items-center rounded-full border px-2 py-2 ${
                  isLight ? 'border-[#1D1610]/18 bg-[#1D1610]/6' : 'border-white/18 bg-white/8'
                }`}
              >
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-1.5 opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="px-2 font-mono-tech text-[11px] font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(9, q + 1))}
                  aria-label="Increase quantity"
                  className="px-1.5 opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <button
                onClick={handleAdd}
                className="group flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-[10.5px] font-bold tracking-[0.14em] uppercase shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: drink.theme.accent,
                  color: drink.theme.accentText,
                }}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>ADDED</span>
                  </>
                ) : (
                  <span>ADD TO BAG ${(unitPrice * qty).toFixed(2)}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM DOCK: Compact Circular Thumbnails + 01 / 06 Progress Bar + DRAG TO EXPLORE */}
      <div className="relative z-20 mx-auto mt-1 flex flex-col items-center gap-2 px-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => triggerSwitch(activeIndex - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-current/25 transition-transform hover:-translate-x-0.5 cursor-pointer"
            aria-label="Previous beverage"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-2">
            {DRINKS.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  onClick={() => triggerSwitch(idx)}
                  aria-label={`Select ${item.name}`}
                  className={`group relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full transition-all duration-300 cursor-pointer ${
                    isActive ? 'scale-115 z-10' : 'opacity-75 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{
                    background: item.theme.cardBg,
                    boxShadow: isActive
                      ? `0 0 0 2px ${isLight ? '#1D1610' : '#FFFFFF'}, 0 0 18px ${item.theme.thumbRing}99`
                      : '0 6px 14px rgba(0,0,0,0.28)',
                  }}
                >
                  <img
                    src={item.cupImage}
                    alt={item.name}
                    draggable={false}
                    className="h-9 sm:h-10 w-auto object-contain transition-transform duration-300 group-hover:-translate-y-0.5"
                  />
                </button>
              );
            })}
          </div>

          <button
            onClick={() => triggerSwitch(activeIndex + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-current/25 transition-transform hover:translate-x-0.5 cursor-pointer"
            aria-label="Next beverage"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-3 text-[9.5px] font-bold tracking-[0.22em] uppercase opacity-75">
          <span className="font-mono-tech">{drink.index} / 06</span>
          <span className="h-[2px] w-24 sm:w-32 rounded-full bg-current/20 overflow-hidden">
            <span
              className="block h-full bg-current transition-all duration-500"
              style={{ width: `${((activeIndex + 1) / DRINKS.length) * 100}%` }}
            />
          </span>
          <span>↔ DRAG TO EXPLORE</span>
          <button
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause beverage reel' : 'Play beverage reel'}
            className="hidden sm:inline-flex items-center gap-1 rounded-full border border-current/25 px-2 py-0.5 text-[8px] font-bold tracking-[0.16em] uppercase cursor-pointer hover:bg-current/10"
          >
            {autoPlay ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
            <span>{autoPlay ? 'REEL ON' : 'REEL PAUSED'}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
