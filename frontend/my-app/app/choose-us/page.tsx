import React from 'react';
import PageBanner from "@/component/layout/PageBanner";
import { 
  ShieldCheck, 
  Cpu, 
  Code2, 
  Layers, 
  BarChart3, 
  Clock 
} from 'lucide-react';
import ScrollReveal from "@/component/shared/ScrollReveal";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Why Choose Us",
  description:
    "Explore Data Lens features for extracting website and image data into structured results with a straightforward workflow.",
  path: "/choose-us",
});

export default function ChooseUsPage() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* 1. BREADCRUMB BANNER */}
      <PageBanner
        title="Why Choose Our Data Extractor"
        currentPath="/choose-us"
        image="https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Why Choose Us" },
        ]}
      />

      {/* MAIN CONTENT AREA */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* 2. BADGE, TITLE & ONE-LINE PARAGRAPH */}
        <ScrollReveal
          as="div"
          direction="up"
          distance={18}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 ring-1 ring-emerald-500/20">
            Unrivaled Advantages
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Built for Speed, Accuracy, and Scale
          </h2>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Discover why developers and businesses trust our engine to process millions of URLs and images every day.
          </p>
        </ScrollReveal>

        {/* 3. CONTENT WITH IMAGE & FEATURE CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Feature Highlights */}
          <ScrollReveal
            as="div"
            direction="left"
            mobileDirection="up"
            distance={18}
            className="lg:col-span-7 space-y-6"
          >
            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow">
              <p className="text-zinc-600 dark:text-zinc-300 mb-4">
                Traditional web scrapers break when web layouts update, and standard OCR tools fail on blurry or styled text. Our smart engine adapts in real-time, delivering clean, structured output without requiring custom parser scripts.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  { icon: Clock, title: "Sub-Second Latency", desc: "Extract data from links or images in under 500ms." },
                  { icon: ShieldCheck, title: "99.9% Extraction Accuracy", desc: "Proprietary AI filters out noise and format artifacts." },
                  { icon: Cpu, title: "Multi-Format Vision OCR", desc: "Recognizes tables, handwriting, and complex graphs." },
                  { icon: Code2, title: "Developer First APIs", desc: "REST & GraphQL APIs ready with SDKs for Node, Python, & Go." }
                ].map((feat, i) => (
                  <ScrollReveal
                    as="div"
                    key={i}
                    direction="up"
                    distance={10}
                    index={i}
                    staggerChildren={0.08}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <feat.icon className="w-5 h-5 text-emerald-500" />
                      <span className="font-semibold text-sm">{feat.title}</span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">{feat.desc}</p>
                  </ScrollReveal>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Visual Image Showcase */}
          <ScrollReveal
            as="div"
            direction="right"
            mobileDirection="up"
            distance={18}
            className="lg:col-span-5 relative min-h-[420px] overflow-hidden rounded-2xl border border-emerald-500/20 bg-zinc-950 shadow-2xl"
          >
            <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.055)_1px,transparent_1px)] bg-[size:28px_28px]" />
            <div className="absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-400/15">
              <div className="absolute inset-8 rounded-full border border-dashed border-emerald-400/25" />
              <div className="absolute inset-16 flex items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 shadow-[0_0_50px_rgba(16,185,129,0.15)]">
                <Cpu className="h-12 w-12 text-emerald-400" />
              </div>
            </div>

            {[
              { label: "URL", icon: Layers, position: "left-6 top-12" },
              { label: "IMAGE", icon: Cpu, position: "right-6 top-12" },
              { label: "JSON", icon: Code2, position: "left-10 bottom-24" },
              { label: "CSV", icon: BarChart3, position: "right-10 bottom-24" },
            ].map(({ label, icon: Icon, position }) => (
              <div
                key={label}
                className={`absolute ${position} flex h-16 w-20 flex-col items-center justify-center rounded-xl border border-white/10 bg-zinc-900/95 shadow-xl backdrop-blur`}
              >
                <Icon className="h-5 w-5 text-emerald-400" />
                <span className="mt-1 text-[10px] font-bold tracking-[0.16em] text-zinc-300">{label}</span>
              </div>
            ))}

            <svg
              className="absolute inset-0 h-full w-full"
              viewBox="0 0 400 420"
              fill="none"
              aria-hidden="true"
            >
              <path d="M82 68C130 68 130 210 200 210" stroke="rgba(52,211,153,.45)" strokeWidth="2" strokeDasharray="5 7" />
              <path d="M318 68C270 68 270 210 200 210" stroke="rgba(52,211,153,.45)" strokeWidth="2" strokeDasharray="5 7" />
              <path d="M96 318C140 318 140 210 200 210" stroke="rgba(52,211,153,.45)" strokeWidth="2" strokeDasharray="5 7" />
              <path d="M304 318C260 318 260 210 200 210" stroke="rgba(52,211,153,.45)" strokeWidth="2" strokeDasharray="5 7" />
            </svg>

            <div className="absolute bottom-5 left-6 right-6 z-10">
              <span className="inline-block rounded-md bg-emerald-500 px-2 py-1 text-xs font-bold text-black">High Performance</span>
              <h3 className="mt-2 text-lg font-bold text-white">Scalable Cloud Scraping & OCR Infrastructure</h3>
            </div>
          </ScrollReveal>
        </div>

        {/* Feature Comparison Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollReveal
            as="div"
            direction="up"
            distance={14}
            index={0}
            staggerChildren={0.12}
            className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <Layers className="w-8 h-8 text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Automated Schema Mapping</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              No need to define selectors. Give us any URL or image, and our model automatically detects structured tables, lists, and metadata.
            </p>
          </ScrollReveal>

          <ScrollReveal
            as="div"
            direction="up"
            distance={14}
            index={1}
            staggerChildren={0.12}
            className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <BarChart3 className="w-8 h-8 text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Batch Processing</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Process thousands of image URLs or webpage links simultaneously with our scalable queue system and instant webhook alerts.
            </p>
          </ScrollReveal>

          <ScrollReveal
            as="div"
            direction="up"
            distance={14}
            index={2}
            staggerChildren={0.12}
            className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
          >
            <ShieldCheck className="w-8 h-8 text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">Anti-Bot & CAPTCHA Bypass</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Integrated rotating residential proxies ensure seamless data extraction without getting blocked by rate limits or security layers.
            </p>
          </ScrollReveal>
        </div>

      </main>
    </div>
  );
}
