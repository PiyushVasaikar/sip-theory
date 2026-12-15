import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DRINKS } from './data/drinks';
import { Navbar } from './components/Navbar';
import { HeroCarousel, CartCustomization } from './components/HeroCarousel';
import { MenuSection } from './components/MenuSection';
import { StoryMarqueeFooter } from './components/StoryMarqueeFooter';
import { BagDrawer, CartItem } from './components/BagDrawer';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [activeDrinkIndex, setActiveDrinkIndex] = useState(0);
  const [bagOpen, setBagOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeSection, setActiveSection] = useState<'hero' | 'menu' | 'story'>('hero');
  const lenisRef = useRef<Lenis | null>(null);

  // Track active scroll section so the fixed navbar adapts ink contrast automatically
  useEffect(() => {
    const updateSection = () => {
      const menuEl = document.getElementById('menu');
      const storyEl = document.getElementById('story');
      const headerOffset = 68;
      if (storyEl && storyEl.getBoundingClientRect().top <= headerOffset) {
        setActiveSection('story');
      } else if (menuEl && menuEl.getBoundingClientRect().top <= headerOffset) {
        setActiveSection('menu');
      } else {
        setActiveSection('hero');
      }
    };
    window.addEventListener('scroll', updateSection, { passive: true });
    updateSection();
    return () => window.removeEventListener('scroll', updateSection);
  }, []);

  // Initialize Lenis smooth scrolling synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = (target: string) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.1 });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToBag = (item: CartCustomization) => {
    const key = `${item.drink.id}-${item.size.id}-${item.milk.id}-${item.sweetness}-${item.ice}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.cartId === key);
      if (existing) {
        return prev.map((c) =>
          c.cartId === key ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { ...item, cartId: key, quantity: 1 }];
    });
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.cartId === cartId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemove = (cartId: string) => {
    setCart((prev) => prev.filter((c) => c.cartId !== cartId));
  };

  const handleCustomizeDrink = (index: number) => {
    setActiveDrinkIndex(index);
    scrollToSection('#hero');
  };

  const bagCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const currentDrink = DRINKS[activeDrinkIndex];

  return (
    <div className="relative min-h-screen w-full">
      <Navbar
        bagCount={bagCount}
        onOpenBag={() => setBagOpen(true)}
        onNavigate={scrollToSection}
        isLightTheme={currentDrink.theme.isLight}
        activeSection={activeSection}
      />

      <main>
        <HeroCarousel
          activeIndex={activeDrinkIndex}
          onSelectIndex={setActiveDrinkIndex}
          onAddToBag={handleAddToBag}
        />

        <MenuSection
          onCustomizeDrink={handleCustomizeDrink}
          onQuickAdd={handleAddToBag}
        />

        <StoryMarqueeFooter
          onSelectDrinkAndScroll={handleCustomizeDrink}
          onScrollTop={() => scrollToSection('#hero')}
        />
      </main>

      <BagDrawer
        isOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}

export default App;
