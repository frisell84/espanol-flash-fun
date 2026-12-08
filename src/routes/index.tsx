import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { words, categories, type Word } from "@/data/words";
import { useAmbientMusic } from "@/hooks/use-ambient-music";
import { useSpeech } from "@/hooks/use-speech";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flashkort Spanska – 586 vanliga ord för nybörjare" },
      {
        name: "description",
        content:
          "Lär dig spanska med vackra flashkort. 586 vanliga nybörjarord i 12 kategorier, med progress och repetition.",
      },
      { property: "og:title", content: "Flashkort Spanska – 586 vanliga ord för nybörjare" },
      {
        property: "og:description",
        content:
          "Lär dig spanska med vackra flashkort. 586 vanliga nybörjarord i 12 kategorier, med progress och repetition.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const ALL = "Alla ord";

type Status = "known" | "review";
type Progress = Record<string, Status>;
type Mode = "all" | "new" | "review";
const PROGRESS_KEY = "flashkort-progress-v1";
const SETTINGS_KEY = "flashkort-settings-v1";

const MODES: { id: Mode; label: string }[] = [
  { id: "all", label: "Alla" },
  { id: "new", label: "Inte klara" },
  { id: "review", label: "Öva mer" },
];

function load<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode etc.): progress just isn't kept.
  }
}

function filterPool(category: string, mode: Mode, progress: Progress): Word[] {
  const inCat = category === ALL ? words : words.filter((w) => w.cat === category);
  if (mode === "new") return inCat.filter((w) => progress[w.es] !== "known");
  if (mode === "review") return inCat.filter((w) => progress[w.es] === "review");
  return inCat;
}

function Index() {
  const [category, setCategory] = useState(ALL);
  const [deck, setDeck] = useState<Word[]>([]);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [review, setReview] = useState(0);
  const [esFirst, setEsFirst] = useState(true);
  const { playing, toggle } = useAmbientMusic();
  const { supported: speechOk, speak } = useSpeech();
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [mode, setMode] = useState<Mode>("all");
  const [progress, setProgress] = useState<Progress>({});
  const [loaded, setLoaded] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  // The deck is drawn from progress only when it is (re)built, so marking a
  // card mid-round doesn't reshuffle the cards still ahead.
  const progressRef = useRef(progress);
  progressRef.current = progress;

  // Load saved progress and settings on the device (never during server render).
  useEffect(() => {
    setProgress(load<Progress>(PROGRESS_KEY, {}));
    const st = load<{ esFirst?: boolean; autoSpeak?: boolean; category?: string; mode?: Mode }>(
      SETTINGS_KEY,
      {},
    );
    if (typeof st.esFirst === "boolean") setEsFirst(st.esFirst);
    if (typeof st.autoSpeak === "boolean") setAutoSpeak(st.autoSpeak);
    if (st.category && (st.category === ALL || categories.includes(st.category)))
      setCategory(st.category);
    if (st.mode && MODES.some((m) => m.id === st.mode)) setMode(st.mode);
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) save(PROGRESS_KEY, progress);
  }, [progress, loaded]);

  useEffect(() => {
    if (loaded) save(SETTINGS_KEY, { esFirst, autoSpeak, category, mode });
  }, [esFirst, autoSpeak, category, mode, loaded]);

  function buildDeck() {
    setDeck(shuffle(filterPool(category, mode, progressRef.current)));
    setI(0);
    setFlipped(false);
    setKnown(0);
    setReview(0);
  }

  useEffect(() => {
    if (loaded) buildDeck();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, mode, loaded]);

  const catWords = category === ALL ? words : words.filter((w) => w.cat === category);
  const knownInCat = catWords.filter((w) => progress[w.es] === "known").length;
  const reviewInCat = catWords.filter((w) => progress[w.es] === "review").length;
  const knownTotal = words.filter((w) => progress[w.es] === "known").length;

  const card = deck[i];
  const done = deck.length > 0 && i >= deck.length;

  useEffect(() => {
    if (autoSpeak && card) speak(card.es, "es-ES");
  }, [autoSpeak, card, speak]);

  function next(ok: boolean) {
    if (card) setProgress((p) => ({ ...p, [card.es]: ok ? "known" : "review" }));
    if (ok) setKnown((n) => n + 1);
    else setReview((n) => n + 1);
    setFlipped(false);
    setTimeout(() => setI((n) => n + 1), 160);
  }

  function restart() {
    buildDeck();
  }

  function resetProgress() {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    setConfirmReset(false);
    progressRef.current = {};
    setProgress({});
    setMode("all");
    buildDeck();
  }

  const pct = deck.length ? Math.min(i / deck.length, 1) * 100 : 0;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-10">
      <header className="text-center">
        <div className="flex items-center justify-center gap-3">
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">
            Español · Nivå A1
          </p>
          <button
            onClick={toggle}
            aria-label={playing ? "Stäng av musik" : "Spela musik"}
            className="rounded-full border border-border bg-card p-2 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            title={playing ? "Stäng av musik" : "Spela lugn musik"}
          >
            {playing ? "🔊" : "🔇"}
          </button>
        </div>
        <h1 className="mt-3 text-5xl leading-none text-foreground sm:text-6xl">
          Flashkort <span className="text-primary">Spanska</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {words.length} vanliga ord · {categories.length} kategorier
          {loaded && knownTotal > 0 && <> · du kan {knownTotal}</>}
        </p>
      </header>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {[ALL, ...categories].map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              c === category
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 flex justify-center">
        <div className="inline-flex rounded-full border border-border bg-card p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setMode(m.id)}
              className={`rounded-full px-3.5 py-1 text-xs transition-colors ${
                m.id === mode
                  ? "bg-sun text-sun-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m.label}
              {m.id === "review" && reviewInCat > 0 && ` (${reviewInCat})`}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 text-center text-xs text-muted-foreground">
          Du kan {knownInCat} av {catWords.length} ord{category === ALL ? "" : " i kategorin"}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>
            Kort {Math.min(i + 1, deck.length)} av {deck.length}
          </span>
          <span>
            ✓ {known} · ↻ {review}
          </span>
        </div>
      </div>

      {loaded && deck.length === 0 ? (
        <section className="mt-10 rounded-3xl border border-border bg-card p-10 text-center shadow-[var(--shadow-card)]">
          <h2 className="text-4xl">{mode === "review" ? "¡Nada que repasar!" : "¡Perfecto!"}</h2>
          <p className="mt-3 text-muted-foreground">
            {mode === "review"
              ? "Inga ord är markerade för att öva mer här."
              : "Du kan alla ord här."}
          </p>
          <button
            onClick={() => setMode("all")}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
          >
            Visa alla ord
          </button>
        </section>
      ) : done ? (
        <section className="mt-10 rounded-3xl border border-border bg-card p-10 text-center shadow-[var(--shadow-card)]">
          <h2 className="text-4xl">¡Muy bien!</h2>
          <p className="mt-3 text-muted-foreground">
            Du klarade {known} av {deck.length} kort.
          </p>
          <button
            onClick={restart}
            className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
          >
            Kör igen
          </button>
        </section>
      ) : (
        card && (
          <>
            <div
              className="flip-scene mt-8 h-72 w-full cursor-pointer select-none sm:h-80"
              onClick={() => setFlipped((f) => !f)}
            >
              <div className={`flip-inner ${flipped ? "flipped" : ""}`}>
                <div className="card-face card-front">
                  <span className="text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
                    {esFirst ? "Español" : "Svenska"}
                  </span>
                  <p className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
                    {esFirst ? card.es : card.sv}
                  </p>
                  {speechOk && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(card.es, "es-ES");
                      }}
                      aria-label="Hör uttalet på spanska"
                      className="mt-4 rounded-full border border-border px-4 py-1.5 text-xs text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
                    >
                      🔈 Uttal
                    </button>
                  )}
                  <span className="mt-4 text-xs text-muted-foreground">{card.cat}</span>
                </div>
                <div className="card-face card-back">
                  <span className="text-[0.65rem] uppercase tracking-[0.3em] opacity-70">
                    {esFirst ? "Svenska" : "Español"}
                  </span>
                  <p className="font-display mt-4 text-5xl leading-tight sm:text-6xl">
                    {esFirst ? card.sv : card.es}
                  </p>
                  {speechOk && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(card.es, "es-ES");
                      }}
                      aria-label="Hör uttalet på spanska"
                      className="mt-4 rounded-full border border-current/30 px-4 py-1.5 text-xs opacity-80 transition-opacity hover:opacity-100"
                    >
                      🔈 Uttal
                    </button>
                  )}
                  <span className="mt-4 text-xs opacity-70">Tryck för att vända</span>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                onClick={() => next(false)}
                className="rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/60"
              >
                ↻ Öva mer
              </button>
              <button
                onClick={() => setFlipped((f) => !f)}
                className="rounded-full bg-sun px-6 py-3 text-sm font-medium text-sun-foreground transition-transform hover:scale-105"
              >
                Vänd
              </button>
              <button
                onClick={() => next(true)}
                className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:scale-105"
              >
                Nästa
              </button>
            </div>

            <div className="mt-6 flex justify-center gap-4 text-xs text-muted-foreground">
              <button
                onClick={() => setEsFirst((v) => !v)}
                className="underline-offset-4 hover:underline"
              >
                Byt riktning ({esFirst ? "ES → SV" : "SV → ES"})
              </button>
              <button onClick={restart} className="underline-offset-4 hover:underline">
                Blanda om
              </button>
              {speechOk && (
                <button
                  onClick={() => setAutoSpeak((v) => !v)}
                  className="underline-offset-4 hover:underline"
                >
                  Auto-uttal: {autoSpeak ? "på" : "av"}
                </button>
              )}
            </div>
            {Object.keys(progress).length > 0 && (
              <div className="mt-3 flex justify-center text-xs text-muted-foreground">
                <button onClick={resetProgress} className="underline-offset-4 hover:underline">
                  {confirmReset ? "Säker? Tryck igen för att nollställa" : "Nollställ framsteg"}
                </button>
              </div>
            )}
          </>
        )
      )}

      <footer className="mt-auto pt-12 text-center text-xs text-muted-foreground">
        Hecho con cariño · öva lite varje dag
        <div className="mt-2">
          <Link to="/integritet" className="underline-offset-4 hover:underline">
            Integritet
          </Link>
        </div>
      </footer>
    </main>
  );
}
