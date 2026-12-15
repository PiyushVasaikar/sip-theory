import React from 'react';
import { ShoppingBag } from 'lucide-react';

interface NavbarProps {
  bagCount: number;
  onOpenBag: () => void;
  onNavigate: (sectionId: string) => void;
  isLightTheme: boolean;
  activeSection: 'hero' | 'menu' | 'story';
}

export const Navbar: React.FC<NavbarProps> = ({
  bagCount,
  onOpenBag,
  onNavigate,
  isLightTheme,
  activeSection,
}) => {
  const navItems = [
    { label: 'Home', target: '#hero' },
    { label: 'Our Drinks', target: '#hero' },
    { label: 'Menu', target: '#menu' },
    { label: 'Our Story', target: '#story' },
  ];

  const useDarkInk =
    activeSection === 'menu' || (activeSection === 'hero' && isLightTheme);

  const barBgClass =
    activeSection === 'menu'
      ? 'bg-[#F6F2EC]/82 backdrop-blur-md border-b border-[#1A1512]/8'
      : activeSection === 'story'
        ? 'bg-[#121214]/82 backdrop-blur-md border-b border-white/8'
        : 'bg-transparent border-b border-transparent';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${barBgClass} ${
        useDarkInk ? 'text-[#1D1610]' : 'text-white'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-12 md:py-5">
        {/* Brand Mark */}
        <button
          onClick={() => onNavigate('#hero')}
          className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer"
          aria-label="SIP THEORY Home"
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${
              useDarkInk
                ? 'border-[#1D1610]/30 bg-[#1D1610]/10'
                : 'border-white/30 bg-white/10'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
              <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
              <path d="M10 2c.5 1.5 2 2 2 3.5" />
            </svg>
          </span>
          <span className="text-[11px] font-bold tracking-[0.22em] uppercase">
            SIP THEORY
          </span>
        </button>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-9">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => onNavigate(item.target)}
              className={`relative text-[12px] font-medium tracking-[0.06em] transition-opacity duration-300 hover:opacity-100 cursor-pointer ${
                useDarkInk ? 'text-[#1D1610]/80' : 'text-white/80'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bag + ORDER NOW CTA matching sip_01, sip_02, sip_04 */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenBag}
            className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-semibold tracking-wide transition-all duration-300 hover:scale-105 cursor-pointer backdrop-blur-md ${
              useDarkInk
                ? 'bg-[#1D1610]/10 hover:bg-[#1D1610]/18 text-[#1D1610] border border-[#1D1610]/15'
                : 'bg-white/12 hover:bg-white/20 text-white border border-white/20'
            }`}
            aria-label={`Open bag with ${bagCount} items`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="font-mono-tech text-[11px]">{bagCount}</span>
          </button>
          <button
            onClick={() => onNavigate('#menu')}
            className={`hidden sm:inline-flex items-center rounded-full px-4 py-2 text-[10px] font-bold tracking-[0.16em] uppercase transition-all duration-300 hover:scale-105 cursor-pointer ${
              useDarkInk
                ? 'bg-[#1D1610] text-white'
                : 'bg-[#E3D19B] text-[#1D1610]'
            }`}
          >
            ORDER NOW
          </button>
        </div>
      </div>
    </header>
  );
};
