"use client";

import Image from "next/image";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, Menu, Play, Search, Sparkles, X } from "lucide-react";
import { ArchiveConsole, ArchiveConsoleHandle } from "@/components/ArchiveConsole";
import { CorpusAtlas } from "@/components/CorpusAtlas";
import { CommandPalette } from "@/components/CommandPalette";
import { TraceAtmosphere } from "@/components/TraceAtmosphere";
import { Magnetic } from "@/components/Magnetic";
import { RevealText } from "@/components/RevealText";
import { Spotlight } from "@/components/Spotlight";

const examples = ["Backtracking", "Heap", "Binary Search"];
const rotatingPrompts = [
  "binary search in a rotated array",
  "what is a HashMap in Java",
  "recursion and the base case",
  "sliding window technique",
  "time complexity of quicksort",
];

export default function HomePage() {
  const archiveRef = useRef<ArchiveConsoleHandle>(null);
  const [query, setQuery] = useState("");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [typePrompt, setTypePrompt] = useState(rotatingPrompts[0]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let phraseIndex = 0;
    let characterIndex = rotatingPrompts[0].length;
    let deleting = true;
    let timeout = 0;
    const advance = () => {
      const phrase = rotatingPrompts[phraseIndex];
      if (deleting) {
        characterIndex -= 1;
        setTypePrompt(phrase.slice(0, characterIndex));
        if (characterIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % rotatingPrompts.length;
          timeout = window.setTimeout(advance, 220);
          return;
        }
      } else {
        characterIndex += 1;
        setTypePrompt(rotatingPrompts[phraseIndex].slice(0, characterIndex));
        if (characterIndex >= rotatingPrompts[phraseIndex].length) {
          deleting = true;
          timeout = window.setTimeout(advance, 1500);
          return;
        }
      }
      timeout = window.setTimeout(advance, deleting ? 24 : 55);
    };
    timeout = window.setTimeout(advance, 1600);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.querySelector<HTMLElement>(".landing-progress");
    const nav = document.querySelector<HTMLElement>(".landing-nav");
    const updateScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      nav?.classList.toggle("is-scrolled", window.scrollY > 40);
      const portrait = document.querySelector<HTMLElement>(".landing-portrait-stage");
      if (portrait && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const heroBottom = document.querySelector(".landing-hero")?.getBoundingClientRect().bottom ?? 0;
        portrait.style.setProperty("--parallax-y", `${Math.max(-80, Math.min(80, (window.innerHeight - heroBottom) * 0.15))}px`);
      }
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    if (reduceMotion) {
      document.body.classList.add("page-ready");
      return () => window.removeEventListener("scroll", updateScroll);
    }

    const revealObserver = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const target = entry.target as HTMLElement;
      target.classList.add("is-visible");
      if (target.id === "query") {
        target.querySelectorAll<HTMLElement>(".grid > div, .flex-col > div").forEach((card, index) => {
          card.animate([{ opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0)" }], {
            duration: 520, delay: index * 80, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both",
          });
        });
      }
      target.querySelectorAll<HTMLElement>(".landing-stat > strong").forEach((number) => {
        const value = Number(number.dataset.value ?? number.textContent);
        if (!Number.isFinite(value)) return;
        const start = performance.now();
        const duration = 1100;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          const current = Number((value * eased).toFixed(value % 1 ? 1 : 0));
          number.textContent = Number.isInteger(value) ? current.toLocaleString("en-US") : String(current);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      if (target.id === "atlas") {
        target.querySelectorAll<HTMLElement>(".divide-y > div").forEach((row, index) => {
          row.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }], {
            duration: 620,
            delay: (index % 7) * 80,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          });
        });
      }
      revealObserver.unobserve(target);
    }), { threshold: 0.13 });
    document.querySelectorAll(".landing-stats,.landing-search-intro,.landing-atlas-intro,.landing-about,.landing-final-cta,#query,#atlas")
      .forEach((element) => revealObserver.observe(element));

    const hero = document.querySelector<HTMLElement>(".landing-hero");
    const spotlight = (event: PointerEvent) => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      hero.style.setProperty("--pointer-x", `${event.clientX - rect.left}px`);
      hero.style.setProperty("--pointer-y", `${event.clientY - rect.top}px`);
    };
    hero?.addEventListener("pointermove", spotlight);
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".landing-page .glow-card"));
    const tilt = (event: PointerEvent) => {
      const card = event.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg) translateY(-6px)`;
    };
    const resetTilt = (event: PointerEvent) => { (event.currentTarget as HTMLElement).style.transform = ""; };
    cards.forEach((card) => { card.addEventListener("pointermove", tilt); card.addEventListener("pointerleave", resetTilt); });
    const portrait = document.querySelector<HTMLElement>(".trace-portrait-shell");
    const tiltPortrait = (event: PointerEvent) => {
      if (!portrait) return;
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
    };
    const resetPortrait = () => { if (portrait) portrait.style.transform = ""; };
    portrait?.addEventListener("pointermove", tiltPortrait);
    portrait?.addEventListener("pointerleave", resetPortrait);
    const onLoad = () => document.body.classList.add("page-ready");
    if (reduceMotion) onLoad();
    const timer = reduceMotion ? 0 : window.setTimeout(onLoad, 600);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      hero?.removeEventListener("pointermove", spotlight);
      cards.forEach((card) => { card.removeEventListener("pointermove", tilt); card.removeEventListener("pointerleave", resetTilt); });
      portrait?.removeEventListener("pointermove", tiltPortrait);
      portrait?.removeEventListener("pointerleave", resetPortrait);
      revealObserver.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const runQuery = (value: string) => {
    if (!value.trim()) return;
    archiveRef.current?.runExternalQuery(value.trim(), "standard");
    document.getElementById("query")?.scrollIntoView({ behavior: "smooth" });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runQuery(query);
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="landing-page min-h-screen overflow-x-hidden">
      <TraceAtmosphere />
      <div className="landing-progress" aria-hidden="true" />
        <header className="landing-nav">
        <a href="#top" className="landing-brand" aria-label="TRACE home">
          <span className="landing-brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>trace<span className="landing-brand-period">.</span></span>
        </a>

        <nav className="landing-desktop-nav" aria-label="Main navigation">
          <a href="#atlas">Atlas</a>
          <a href="#search">Search</a>
          <a href="#about">About TRACE</a>
        </nav>

        <div className="landing-nav-actions">
          <button className="landing-search-shortcut" onClick={() => setPaletteOpen(true)} type="button">
            <Search size={15} aria-hidden="true" /> Search <kbd>⌘ K</kbd>
          </button>
          <Magnetic className="landing-button landing-button-dark landing-nav-cta" href="#search">
            Start searching <ArrowRight size={16} aria-hidden="true" />
          </Magnetic>
          <button
            className="landing-menu-toggle"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="landing-mobile-nav" aria-label="Mobile navigation">
            <a href="#atlas" onClick={closeMobileMenu}>Atlas</a>
            <a href="#search" onClick={closeMobileMenu}>Search</a>
            <a href="#about" onClick={closeMobileMenu}>About TRACE</a>
          </nav>
        )}
      </header>

      <main>
        <section className="landing-hero" id="top">
          <div className="landing-hero-orb landing-hero-orb-one" aria-hidden="true" />
          <div className="landing-hero-orb landing-hero-orb-two" aria-hidden="true" />
          <div className="landing-hero-grid">
            <div className="landing-hero-copy">
              <div className="landing-eyebrow"><span /> A little clarity goes a long way</div>
              <h1 aria-label="79 hours of lectures. One search. Exact second.">
                <span className="trace-hero-line">79 hours of lectures.</span>
                <span className="trace-hero-line">One search.</span>
                <span className="trace-hero-accent">Exact second.</span>
              </h1>
              <div className="trace-credits">
                <a href="https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ" target="_blank" rel="noreferrer">Lectures by <b>Kunal Kushwaha</b></a>
                <span className="trace-powered">⚡ Powered by <b>TRACE</b></span>
              </div>
              <p className="landing-hero-lede">
                A faster way to revisit Java and DSA, grasp the concepts, and find the exact moment you need.
              </p>
              <button className="trace-type-prompt" type="button" onClick={() => setPaletteOpen(true)} aria-label={`Search lectures. Suggested query: ${typePrompt}`}>
                <span className="trace-prompt-mark">›</span><span className="trace-prompt-text">{typePrompt}</span><kbd>⌘K</kbd>
              </button>
              <div className="landing-hero-actions">
                <Magnetic className="landing-button landing-button-dark trace-gradient-button" href="#search">
                  Start searching <ArrowRight size={16} aria-hidden="true" />
                </Magnetic>
                <Magnetic className="landing-button landing-button-outline" href="#atlas">
                  Explore the atlas <ArrowUpRight size={16} aria-hidden="true" />
                </Magnetic>
              </div>
              <div className="landing-made-for"><Sparkles size={14} aria-hidden="true" /> A student-built tool for curious learners.</div>
            </div>

            <Spotlight className="landing-portrait-stage">
              <div className="landing-photo-glow" aria-hidden="true" />
              <div className="trace-portrait-shell">
                <div className="trace-portrait-rim" aria-hidden="true" />
                <div className="landing-portrait-frame">
                  <Image
                    src="/assets/creator-portrait.png"
                    alt="Creator of TRACE"
                    fill
                    priority
                    sizes="(max-width: 760px) 90vw, 43vw"
                    className="landing-portrait-image"
                  />
                  <div className="landing-portrait-shade" />
                  <div className="trace-scanline" aria-hidden="true" />
                  <div className="landing-portrait-caption">
                    <span>CREATOR OF TRACE</span>
                    <strong>Student-built archive</strong>
                  </div>
                </div>
              </div>
              <button className="landing-hit-card glow-card trace-time-chip" type="button" onClick={() => runQuery("Binary Search")} aria-label="Search Binary Search, found at 4 hours 32 minutes 18 seconds">
                <span className="landing-hit-play"><Play size={13} fill="currentColor" /></span>
                <span className="landing-hit-copy"><strong>04:32:18</strong><span>Binary Search <i>·</i> found</span></span>
                <span className="landing-hit-status"><Check size={12} /> FOUND</span>
              </button>
              <div className="landing-fact-card landing-fact-course trace-course-chip">
                <span className="landing-fact-icon"><ArrowDownRight size={15} /></span>
                <div><strong>69 lectures <b>·</b> 79.6 hours</strong><small>One course, endless discoveries.</small></div>
              </div>
              <span className="landing-spark landing-spark-one" aria-hidden="true">✳</span>
              <span className="landing-spark landing-spark-two" aria-hidden="true">✳</span>
            </Spotlight>
          </div>
          <a className="landing-scroll-cue" href="#stats">Scroll to explore <span>↓</span></a>
        </section>

        <div className="trace-topic-marquee" aria-label="Topics in the lecture archive">
          <div>{["Arrays", "Recursion", "Linked Lists", "Binary Search", "Trees", "Graphs", "Dynamic Programming", "Java OOP", "Stacks", "Heaps", "Arrays", "Recursion", "Linked Lists", "Binary Search", "Trees", "Graphs", "Dynamic Programming", "Java OOP", "Stacks", "Heaps"].map((topic, index) => <span key={`${topic}-${index}`}>{topic}<b>✦</b></span>)}</div>
        </div>

        <section className="landing-stats" id="stats" aria-label="Course at a glance">
          <div className="landing-stats-heading"><span>The course, at a glance</span><strong>Big ideas.<br /><em>Made findable.</em></strong></div>
          <div className="landing-stat"><strong data-value="69">69</strong><span>lectures</span><small>One complete course</small></div>
          <div className="landing-stat"><strong data-value="79.6">79.6</strong><span>hours of learning</span><small>At your own pace</small></div>
          <div className="landing-stat"><strong data-value="7">7</strong><span>thoughtful modules</span><small>From foundations to interview prep</small></div>
          <div className="landing-stat"><strong data-value="7055">7,055</strong><span>transcript passages</span><small>Searchable moments</small></div>
        </section>

        <section className="landing-search-intro" id="search">
          <div className="landing-section-kicker"><span /> Find your moment</div>
          <div className="landing-search-heading">
            <div>
              <h2>
                Find the explanation.{" "}
                <span className="trace-heading-accent">Open its source.</span>
              </h2>
              <p>Search a concept, then open its exact moment in the original lesson.</p>
            </div>
            <span className="landing-search-note">Search the lecture archive <ArrowDownRight size={18} /></span>
          </div>
          <form className="landing-search-form" onSubmit={submit}>
            <Search size={19} aria-hidden="true" />
            <input
              aria-label="Search lecture topics"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “binary search”, “heap” or “backtracking”…"
            />
            <button type="submit">Search lessons <ArrowRight size={15} aria-hidden="true" /></button>
          </form>
          <div className="landing-search-examples"><span>Try searching for</span>{examples.map((example) => (
            <button key={example} type="button" onClick={() => { setQuery(example); runQuery(example); }}>{example}<ArrowUpRight size={12} /></button>
          ))}</div>
        </section>

        <ArchiveConsole ref={archiveRef} />

        <section className="landing-atlas-intro" aria-labelledby="atlas-heading">
          <div className="landing-section-kicker"><span /> Your course companion</div>
          <div className="landing-atlas-heading">
            <h2 className="landing-atlas-title">
              69 lectures.{" "}
              <span className="trace-heading-accent">One searchable atlas.</span>
            </h2>
            <p>Seven modules, a world of ideas. Pick a place to begin, or search the full course above.</p>
          </div>
        </section>
        <CorpusAtlas onQueryTopic={runQuery} />

        <section className="landing-about" id="about">
          <div className="landing-about-photo">
            <Image
              src="/assets/creator-portrait.png"
              alt="Creator of TRACE"
              fill
              sizes="(max-width: 760px) 90vw, 38vw"
              className="landing-about-image"
            />
            <div className="landing-about-photo-label">THE STUDENT BEHIND TRACE ↗</div>
          </div>
          <div className="landing-about-copy">
            <div className="landing-section-kicker"><span /> A student-built tool</div>
            <h2>Why this exists</h2>
            <p>I built this as a student. It turns 79.6 hours of Java and DSA lectures into a searchable map. I can return to the exact explanation without replaying whole lessons.</p>
            <div className="landing-quote">A clearer path back to the ideas that matter.<span>A note from a student</span></div>
            <a className="landing-credit-card" href="https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ" target="_blank" rel="noreferrer">
              <span>LECTURE SOURCE</span><strong>Lectures by Kunal Kushwaha</strong><ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        <section className="landing-final-cta">
          <div className="landing-final-orb" aria-hidden="true" />
          <div className="landing-section-kicker"><span /> Ready when you are</div>
          <h2>Your next aha moment <br />is waiting.</h2>
          <p>Find the part you need, then keep moving forward.</p>
          <a className="landing-button landing-button-dark" href="#search">Find your moment <ArrowRight size={16} /></a>
        </section>
      </main>

      <footer className="landing-footer">
        <a href="#top" className="landing-brand"><span className="landing-brand-mark" aria-hidden="true"><i /><i /><i /></span><span>trace<span className="landing-brand-period">.</span></span></a>
        <a className="trace-footer-source" href="https://www.youtube.com/playlist?list=PL9gnSGHSqcnr_DxHsP7AW9ftq0AtAyYqJ" target="_blank" rel="noreferrer">Lectures by Kunal Kushwaha <ArrowUpRight size={14} aria-hidden="true" /></a>
      </footer>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onQueryTopic={runQuery} />
    </div>
  );
}
