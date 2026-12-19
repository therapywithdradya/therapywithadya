"use client";

import { Show, SignOutButton, UserButton } from "@clerk/nextjs";
import { CalendarDays, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SIGN_IN_URL } from "@/lib/auth-urls";

const defaultNavItems = [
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
  navItems = defaultNavItems,
}: {
  siteName?: string;
  bookHref?: string;
  bookLabel?: string;
  /** Menu links from the admin's menu settings; hidden ones are already removed. */
  navItems?: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  const isHome = pathname === "/";

  return (
    <>
      {/* Main Site Header: near-black, so it never blends with a section wash */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950 text-white shadow-[0_2px_14px_rgba(17,17,17,0.18)]">
        <div className="mx-auto flex max-w-[75rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16 sm:h-[4.5rem]">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className="rounded-md font-heading text-base sm:text-lg font-bold tracking-tight text-white hover:text-[#F6D9DE] transition shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
                  className={`rounded-lg px-2 xl:px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    active
                      ? "bg-[#F6D9DE] text-neutral-900 font-semibold"
                      : "text-neutral-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={bookHref}
              className="ml-2 inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-900 shadow-sm hover:bg-[#F6D9DE] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {bookLabel}
            </Link>
            {/* Fixed width, so the menu does not move while the login state loads */}
            <div className="flex w-[4.5rem] shrink-0 items-center justify-center">
              <Show when="signed-out">
                <Link
                  href={SIGN_IN_URL}
                  className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Log in
                </Link>
              </Show>
              <Show when="signed-in">
                <UserButton
                  appearance={{
                    elements: {
                      userButtonTrigger: { "&:focus-visible": { outline: "2px solid #fff", outlineOffset: "2px" } },
                      userButtonPopoverActionButton__manageAccount: { display: "none" },
                    },
                  }}
                >
                  <UserButton.MenuItems>
                    <UserButton.Link
                      label="My bookings"
                      labelIcon={<CalendarDays className="size-4" aria-hidden="true" />}
                      href="/my-bookings"
                    />
                  </UserButton.MenuItems>
                </UserButton>
              </Show>
            </div>
          </nav>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href={bookHref}
              className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-xl bg-white px-3 py-2 text-xs font-semibold sm:px-3.5 sm:text-sm text-neutral-900 shadow-sm hover:bg-[#F6D9DE] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {bookLabel}
            </Link>
            <button
              type="button"
              onClick={() => setOpenPath(open ? null : pathname)}
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-white/20 bg-white/5 text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {open ? (
          <nav
            aria-label="Mobile Primary"
            className="border-t border-white/10 bg-neutral-950 px-4 py-4 sm:px-6 lg:hidden"
          >
            <ul className="space-y-1">
              <li>
                <Link
                  href="/"
                  aria-current={isHome ? "page" : undefined}
                  className={`block rounded-xl px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isHome ? "bg-[#F6D9DE] text-neutral-900 font-semibold" : "text-neutral-200 hover:bg-white/10"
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
                      className={`block rounded-xl px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        active ? "bg-[#F6D9DE] text-neutral-900 font-semibold" : "text-neutral-200 hover:bg-white/10"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 border-t border-white/10 pt-2">
                <Show when="signed-out">
                  <Link
                    href={SIGN_IN_URL}
                    className="block rounded-xl px-4 py-2.5 text-sm font-medium text-neutral-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Log in
                  </Link>
                </Show>
                <Show when="signed-in">
                  <Link
                    href="/my-bookings"
                    aria-current={pathname === "/my-bookings" ? "page" : undefined}
                    className={`block rounded-xl px-4 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      pathname === "/my-bookings"
                        ? "bg-[#F6D9DE] text-neutral-900 font-semibold"
                        : "text-neutral-200 hover:bg-white/10"
                    }`}
                  >
                    My bookings
                  </Link>
                  <SignOutButton>
                    <button
                      type="button"
                      className="block w-full rounded-xl px-4 py-2.5 text-left text-sm font-medium text-neutral-200 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Sign out
                    </button>
                  </SignOutButton>
                </Show>
              </li>
            </ul>
          </nav>
        ) : null}
      </header>
    </>
  );
}
