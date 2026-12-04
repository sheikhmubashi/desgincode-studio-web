"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

// Fallback nav items if Sanity has no data yet
const FALLBACK_NAV = [
 { label: "NEWS", href: "/news" },
 { label: "ABOUT US", href: "/about-us" },
 { label: "ARCHITECTURE", href: "/architecture" },
 { label: "INTERIORS", href: "/interiors" },
 { label: "PEOPLE", href: "/people" },
 { label: "CONTACT US", href: "/contact-us" },
];

export default function MainHeader() {
 const [isMenuOpen, setIsMenuOpen] = useState(false);
 const navItems = FALLBACK_NAV;

 return (
  <header className="relative w-full bg-white">
   <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between h-16 lg:h-[150px] gap-10">
    {/* Logo */}
    <Link href="/navigation" className="shrink-0">
     <Image
      src="/logo.svg"
      alt="Logo"
      width={40}
      height={40}
      priority
      loading="eager"
      className="lg:w-[60px] lg:h-[60px]"
     />
    </Link>

    {/* Mobile Menu Button */}
    <button
     className="lg:hidden p-2"
     onClick={() => setIsMenuOpen(!isMenuOpen)}
     aria-label={isMenuOpen ? "Close menu" : "Open menu"}
     aria-expanded={isMenuOpen}
     aria-controls="primary-navigation"
    >
     {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
    </button>

    <nav
     id="primary-navigation"
     aria-label="Primary navigation"
     className={`absolute left-0 top-full z-50 w-full overflow-hidden border-t border-gray-200 bg-white transition-all duration-300 ease-in-out lg:static lg:z-auto lg:max-h-none lg:w-auto lg:overflow-visible lg:border-0 lg:bg-transparent lg:opacity-100 lg:visible ${
     isMenuOpen
      ? "visible max-h-dvh opacity-100"
      : "invisible max-h-0 opacity-0"
     }`}
    >
     <div className="mx-auto flex max-w-7xl flex-col space-y-5 px-6 py-6 lg:flex-row lg:items-center lg:space-y-0 lg:space-x-8 lg:px-0 lg:py-0">
      {navItems.map((item) => (
       <Link
        key={item.href}
        href={item.href}
        className="nav-link block leading-none transition-colors duration-150 hover:text-[#C3D6D4] lg:whitespace-nowrap"
        onClick={() => setIsMenuOpen(false)}
       >
        {item.label}
       </Link>
      ))}
     </div>
    </nav>
    </div>
  </header>
 );
}
