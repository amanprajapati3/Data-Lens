"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  ChevronDown,
  Code2,
  Database,
  Eraser,
  FileArchive,
  FileJson,
  FileText,
  Image as ImageIcon,
  Link2,
  Menu,
  Minimize2,
  QrCode,
  ScanText,
  ShieldCheck,
  X,
} from "lucide-react";
import { GrGithub } from "react-icons/gr";
import ThemeToggle from "./ThemeToggle";

interface ToolLink {
  label: string;
  href: string;
  icon: LucideIcon;
  subItems?: { label: string; href: string; icon: LucideIcon }[];
}

interface ToolCategory {
  label: string;
  items: ToolLink[];
}

const TOOL_CATEGORIES: ToolCategory[] = [
  {
    label: "Data Tools",
    items: [
      {
        label: "Data Extractor",
        href: "/data-extract",
        icon: Database,
        subItems: [
          { label: "From Image", href: "/data-extract?mode=image", icon: ImageIcon },
          { label: "From URL", href: "/data-extract?mode=url", icon: Link2 },
        ],
      },
      { label: "JSON ↔ CSV", href: "/json-csv", icon: FileJson },
      { label: "OCR Extractor", href: "/ocr-extractor", icon: ScanText },
    ],
  },
  {
    label: "Image Tools",
    items: [
      { label: "Image Converter", href: "/image-convert", icon: ImageIcon },
      { label: "Image Compress", href: "/image-compress", icon: Minimize2 },
      { label: "Image BG Removal", href: "/image-bg-removal", icon: Eraser },
    ],
  },
  {
    label: "PDF Tools",
    items: [
      { label: "PDF Compressor", href: "/pdf-compressor", icon: FileArchive },
      { label: "PDF ↔ Word", href: "/pdf-to-word", icon: FileText },
    ],
  },
  {
    label: "Developer Tools",
    items: [
      { label: "Markdown ↔ HTML", href: "/markdown-html", icon: Code2 },
      { label: "JSON Formatter", href: "/json-formatter", icon: FileJson },
      { label: "JSON Validator", href: "/json-validator", icon: ShieldCheck },
    ],
  },
  {
    label: "More Tools",
    items: [
      { label: "ZIP & Unzip", href: "/zip-tool", icon: Archive },
      { label: "QR Code Generator", href: "/qr-code", icon: QrCode },
    ],
  },
];

const navItemClass =
  "nav-hover rounded-md px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300";

const activeNavItemClass =
  "bg-black text-white dark:bg-white dark:text-gray-800";

function getPath(href: string) {
  return href.split("?")[0];
}

function isCategoryActive(category: ToolCategory, pathname: string) {
  return category.items.some(
    (item) =>
      getPath(item.href) === pathname ||
      item.subItems?.some((subItem) => getPath(subItem.href) === pathname),
  );
}

export default function Header() {
  const pathname = usePathname();
  const desktopNavRef = useRef<HTMLElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>(
    null,
  );
  const [openDesktopCategory, setOpenDesktopCategory] = useState<string | null>(
    null,
  );

  const isActivePage = (href: string) => pathname === getPath(href);
  const getNavItemClass = (isActive: boolean) =>
    `${navItemClass} ${isActive ? activeNavItemClass : ""}`;

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!openDesktopCategory) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !desktopNavRef.current?.contains(event.target)
      ) {
        setOpenDesktopCategory(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDesktopCategory(null);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openDesktopCategory]);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:border-gray-800 dark:bg-black/95 dark:supports-[backdrop-filter]:bg-black/80">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white sm:h-9 sm:w-9">
              <Database className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-gray-900 dark:text-gray-100 sm:text-lg">
                Data Lens
              </span>
            </div>
            <span className="ml-2 hidden rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 sm:inline-flex">
              Free Tool
            </span>
          </Link>

          <nav
            ref={desktopNavRef}
            className="hidden flex-1 items-center justify-center gap-1 lg:flex"
            aria-label="Main navigation"
          >
            <Link
              href="/"
              className={getNavItemClass(isActivePage("/"))}
              aria-current={isActivePage("/") ? "page" : undefined}
              onClick={() => setOpenDesktopCategory(null)}
            >
              Home
            </Link>

            {TOOL_CATEGORIES.map((category) => {
              const isActive = isCategoryActive(category, pathname);
              const isOpen = openDesktopCategory === category.label;
              const menuId = `desktop-${category.label
                .toLowerCase()
                .replace(/\s+/g, "-")}-menu`;

              return (
                <div
                  key={category.label}
                  className="relative"
                  onBlur={(event) => {
                    if (
                      event.relatedTarget instanceof Node &&
                      !event.currentTarget.contains(event.relatedTarget)
                    ) {
                      setOpenDesktopCategory(null);
                    }
                  }}
                >
                  <button
                    type="button"
                    className={`${getNavItemClass(isActive)} inline-flex cursor-pointer items-center gap-1.5`}
                    aria-haspopup="true"
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() =>
                      setOpenDesktopCategory(isOpen ? null : category.label)
                    }
                  >
                    {category.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div
                    id={menuId}
                    className={`absolute left-1/2 top-full z-50 mt-2 w-[min(34rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-gray-200 bg-white p-3 shadow-xl transition-all duration-200 dark:border-gray-700 dark:bg-gray-900 ${
                      isOpen
                        ? "visible translate-y-0 opacity-100"
                        : "invisible pointer-events-none translate-y-2 opacity-0"
                    }`}
                  >
                    <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                      {category.label}
                    </p>
                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                      {category.items.map(({ label, href, icon: Icon, subItems }) => (
                        <div
                          key={href}
                          className="min-w-0 rounded-lg p-1"
                        >
                          <Link
                            href={href}
                            onClick={() => setOpenDesktopCategory(null)}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
                              isActivePage(href)
                                ? "text-blue-700 dark:text-blue-300"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                            aria-current={
                              isActivePage(href) ? "page" : undefined
                            }
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="truncate">{label}</span>
                          </Link>
                          {subItems && (
                            <div className="ml-14 flex flex-wrap gap-x-3 gap-y-1 px-3 pb-2">
                              {subItems.map((subItem) => (
                                <Link
                                  key={subItem.href}
                                  href={subItem.href}
                                  onClick={() => setOpenDesktopCategory(null)}
                                  className="text-xs font-medium text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-300"
                                >
                                  {subItem.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="https://github.com/amanprajapati3"
              className="hidden items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:focus:ring-offset-gray-900 sm:inline-flex"
            >
              <span className="h-4 w-4">
                <GrGithub />
              </span>
              <span className="hidden lg:inline">GitHub</span>
            </a>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => {
                setOpenDesktopCategory(null);
                setMobileOpen(true);
              }}
              aria-label="Open menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:focus:ring-offset-gray-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-[70] bg-black/50 transition-opacity duration-300 ease-out lg:hidden"
          />

          <aside className="fixed inset-y-0 left-0 z-[80] flex w-72 max-w-[85%] flex-col border-r border-gray-200 bg-white shadow-2xl transition-transform duration-300 ease-out dark:border-gray-800 dark:bg-gray-950 lg:hidden">
            <div className="flex h-14 items-center justify-between border-b border-gray-200 px-4 dark:border-gray-800 sm:h-16">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-600 text-white sm:h-14 sm:w-14">
                <Database className="h-6 w-6 sm:h-8 sm:w-8" />
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:focus:ring-offset-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              className="flex flex-1 flex-col gap-1 overflow-y-auto p-4"
              aria-label="Mobile navigation"
            >
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className={`${getNavItemClass(isActivePage("/"))} px-3 py-2.5`}
                aria-current={isActivePage("/") ? "page" : undefined}
              >
                Home
              </Link>

              {TOOL_CATEGORIES.map((category) => {
                const isActive = isCategoryActive(category, pathname);
                const isOpen = openMobileCategory === category.label;
                const menuId = `mobile-${category.label
                  .toLowerCase()
                  .replace(/\s+/g, "-")}-menu`;

                return (
                  <div key={category.label}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMobileCategory(isOpen ? null : category.label)
                      }
                      aria-expanded={isOpen}
                      aria-controls={menuId}
                      className={`${getNavItemClass(isActive)} flex w-full cursor-pointer items-center justify-between px-3 py-2.5`}
                    >
                      {category.label}
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      id={menuId}
                      className={`grid transition-all duration-200 ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "pointer-events-none grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-col gap-1 pl-3 pt-1">
                          {category.items.map(
                            ({ label, href, icon: Icon, subItems }) => (
                              <div key={href}>
                                <Link
                                  href={href}
                                  onClick={() => setMobileOpen(false)}
                                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
                                    isActivePage(href)
                                      ? "text-blue-700 dark:text-blue-300"
                                      : "text-gray-600 dark:text-gray-400"
                                  }`}
                                  aria-current={
                                    isActivePage(href) ? "page" : undefined
                                  }
                                >
                                  <Icon className="h-4 w-4" />
                                  {label}
                                </Link>
                                {subItems && (
                                  <div className="ml-10 flex flex-col gap-1 border-l border-gray-200 py-1 pl-3 dark:border-gray-700">
                                    {subItems.map((subItem) => {
                                      const SubIcon = subItem.icon;
                                      return (
                                        <Link
                                          key={subItem.href}
                                          href={subItem.href}
                                          onClick={() => setMobileOpen(false)}
                                          className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
                                        >
                                          <SubIcon className="h-3.5 w-3.5" />
                                          {subItem.label}
                                        </Link>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </nav>
          </aside>
        </>
      )}
    </>
  );
}
