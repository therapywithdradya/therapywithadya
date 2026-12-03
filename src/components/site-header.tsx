"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navItems = [
  { href: `/about`, label: "About" },
  { href: `/services`, label: "Services" },
  { href: `/sessions`, label: "Sessions" },
  { href: `/events`, label: "Events" },
  { href: `/gallery`, label: "Gallery" },
  { href: `/reviews`, label: "Reviews" },
  { href: `/contact`, label: "Contact" },
];

export function SiteHeader({
  siteName = "Therapy with Dr. Adya",
  bookHref = "/book",
  bookLabel = "Book a session",
}: {
  siteName?: string;
  bookHref?: string;
  bookLabel?: string;
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  const isHome = pathname === "/";

  return (
    <>
      {/* Main Site Header (Beige / Black / Pink) */}
      <header className="sticky top-0 z-40 border-b border-[#E3D5BC]/80 bg-[#FAF6EE]/92 backdrop-blur-md shadow-[0_2px_14px_rgba(17,17,17,0.06)]">
        <div className="mx-auto flex max-w-[75rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16 sm:h-[4.5rem]">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className="font-heading text-base sm:text-lg font-bold tracking-tight text-neutral-800 hover:text-pink-700 transition shrink-0"
          >
            {siteName}
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-[#F3E1E4] text-pink-700 font-semibold"
                      : "text-neutral-600 hover:bg-[#FAF0F1] hover:text-pink-700"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={bookHref}
              className="ml-2 inline-flex items-center justify-center rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-black transition"
            >
              {bookLabel}
            </Link>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href={bookHref}
              className="inline-flex min-h-10 items-center justify-center rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-semibold sm:text-sm text-white shadow-sm hover:bg-black transition"
            >
              {bookLabel}
            </Link>
            <button
              type="button"
              onClick={() => setOpenPath(open ? null : pathname)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-[#E3D5BC] bg-white text-neutral-700 hover:bg-pink-50"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {open ? (
          <nav
            aria-label="Mobile Primary"
            className="border-t border-[#E3D5BC] bg-[#FAF6EE] px-4 py-4 sm:px-6 lg:hidden"
          >
            <ul className="space-y-1">
              <li>
                <Link
                  href="/"
                  aria-current={isHome ? "page" : undefined}
                  className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${
                    isHome ? "bg-[#F3E1E4] text-pink-700 font-semibold" : "text-neutral-700"
                  }`}
                >
                  Home
                </Link>
              </li>
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${
                        active ? "bg-[#F3E1E4] text-pink-700 font-semibold" : "text-neutral-700 hover:bg-pink-50/70"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
}
