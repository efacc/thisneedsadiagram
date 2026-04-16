"use client";

import { useState, useRef, useEffect } from "react";
import MermaidDiagram from "@/components/MermaidDiagram";
import DoodleBackground from "@/components/DoodleBackground";
import MemeGenerator from "@/components/MemeGenerator";

const SNARKY_PLACEHOLDERS = [
  "Paste that 47-paragraph Slack message here...",
  "Go ahead, dump your \"quick summary\" that's longer than War and Peace...",
  "Paste the meeting notes nobody will ever read...",
  "Drop that email chain your manager forwarded to \"align\" everyone...",
  "Insert the requirements doc that could've been a flowchart...",
];

const LOADING_MESSAGES = [
  "Reading your novel...",
  "Translating corporate speak into shapes...",
  "Wondering why this wasn't a diagram in the first place...",
  "Counting the unnecessary adjectives...",
  "Converting buzzwords into boxes and arrows...",
  "Per my previous email, I'm making your diagram...",
  "This could've been a flowchart, but here we are...",
  "Extracting meaning from the synergy...",
  "Diagramming what 3 meetings couldn't explain...",
  "Turning your stream of consciousness into something useful...",
];

const SNARKY_TAGLINES = [
  "Because not everything needs to be a 12-paragraph email.",
  "For when \"I'll just write a quick summary\" turns into a novella.",
  "Turning your coworker's wall of text into something useful since 2026.",
  "Because some people use 500 words when a flowchart would do.",
  "The passive-aggressive way to say \"this should've been a diagram.\"",
];

export default function Home() {
  const MAX_TEXT_LENGTH = 15_000;
  const MAX_IMAGE_SIZE_MB = 5;

  const [input, setInput] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [diagramCode, setDiagramCode] = useState<string | null>(null);
  const [snarkComment, setSnarkComment] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const textTooLong = input.length > MAX_TEXT_LENGTH;

  const [placeholder, setPlaceholder] = useState(SNARKY_PLACEHOLDERS[0]);
  const [tagline, setTagline] = useState(SNARKY_TAGLINES[0]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!mounted) {
      setPlaceholder(SNARKY_PLACEHOLDERS[Math.floor(Math.random() * SNARKY_PLACEHOLDERS.length)]);
      setTagline(SNARKY_TAGLINES[Math.floor(Math.random() * SNARKY_TAGLINES.length)]);
      setMounted(true);
    }
  }, [mounted]);

  const cycleLoadingMessage = () => {
    let i = 0;
    const pick = () =>
      LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)];
    setLoadingMessage(pick());
    const interval = setInterval(() => {
      i++;
      if (i > 20) {
        clearInterval(interval);
        return;
      }
      setLoadingMessage(pick());
    }, 2500);
    return interval;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      setError(`That image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Keep it under ${MAX_IMAGE_SIZE_MB} MB — we're making diagrams, not hosting your photo album.`);
      return;
    }
    setError(null);
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!input.trim() && !imageFile) return;
    if (textTooLong) return;
    setLoading(true);
    setError(null);
    setDiagramCode(null);
    setSnarkComment(null);
    const interval = cycleLoadingMessage();

    try {
      const body: Record<string, string> = {};
      if (input.trim()) body.text = input.trim();
      if (imagePreview) body.image = imagePreview;

      const res = await fetch("/api/diagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const remainingHeader = res.headers.get("X-RateLimit-Remaining");
      if (remainingHeader !== null) setRemaining(parseInt(remainingHeader, 10));

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || `Request failed (${res.status})`);
      }

      const data = await res.json();
      setDiagramCode(data.mermaid);
      setSnarkComment(data.snark);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Even I can't diagram this. Try again."
      );
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  const handleReset = () => {
    setInput("");
    setDiagramCode(null);
    setSnarkComment(null);
    setError(null);
    clearImage();
  };

  return (
    <div className="flex flex-col flex-1 items-center bg-background font-sans relative min-h-screen">
      <DoodleBackground />

      <main className="relative z-10 flex flex-1 w-full max-w-2xl flex-col items-center gap-8 px-6 py-16 sm:py-24">
        {/* Header */}
        <div className="text-center space-y-4 animate-fade-in">
          <div className="inline-flex items-center gap-2 rounded-full bg-red-50 border border-red-100 px-4 py-1.5 text-xs font-medium text-red-600 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 9v4" /><path d="M12 17h.01" />
              <path d="M3.262 13.424a1.932 1.932 0 0 1 0-2.848L11.08 3.2a1.2 1.2 0 0 1 1.84 0l7.818 7.376a1.932 1.932 0 0 1 0 2.848L12.92 20.8a1.2 1.2 0 0 1-1.84 0z" />
            </svg>
            Another memo detected
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-foreground leading-tight">
            This Needs<br />
            a Diagram<span className="title-accent">.</span>
          </h1>
          <p className="text-lg text-muted max-w-md mx-auto leading-relaxed">{tagline}</p>
        </div>

        {/* Input area */}
        {!diagramCode && (
          <div className="w-full space-y-4 animate-fade-in-slow">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder}
                rows={7}
                className={`w-full rounded-xl border bg-white/70 p-4 text-foreground placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-accent/30 resize-y text-base leading-relaxed font-sans transition-colors ${textTooLong ? "border-red-400 focus:border-red-400" : "border-stone-200 focus:border-accent"}`}
                disabled={loading}
              />
              {input.length > 0 && (
                <div className={`text-xs text-right -mt-2 ${textTooLong ? "text-red-500 font-medium" : "text-stone-400"}`}>
                  {input.length.toLocaleString()} / {MAX_TEXT_LENGTH.toLocaleString()} characters
                  {textTooLong && " — okay Tolstoy, rein it in"}
                </div>
              )}

              {/* Divider with "or" */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-stone-200" />
                <span className="text-xs text-stone-400 uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-stone-200" />
              </div>

              {/* Image upload */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sm text-muted hover:text-foreground transition-colors flex items-center gap-2 cursor-pointer group"
                  disabled={loading}
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-stone-100 group-hover:bg-stone-200 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                      <circle cx="9" cy="9" r="2" />
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                    </svg>
                  </span>
                  {imageFile ? "Change image" : "Upload a photo of a whiteboard, napkin sketch, or wall of text"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                {imageFile && (
                  <button
                    onClick={clearImage}
                    className="text-sm text-accent hover:text-accent-hover transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>

              {/* Image preview */}
              {imagePreview && (
                <div className="relative w-full max-h-48 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                  <img
                    src={imagePreview}
                    alt="Upload preview"
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              onClick={handleSubmit}
              disabled={loading || textTooLong || (!input.trim() && !imageFile)}
              className="w-full rounded-xl btn-submit disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-white font-semibold py-3.5 px-6 text-base cursor-pointer"
            >
              {loading ? (
                <span className="animate-pulse-snark">{loadingMessage}</span>
              ) : (
                "Make it a diagram"
              )}
            </button>

            {/* Meme generator */}
            <MemeGenerator />

            {remaining !== null && remaining <= 3 && remaining > 0 && (
              <p className="text-xs text-amber-600 text-center">
                {remaining} diagram{remaining === 1 ? "" : "s"} left this hour. Use them wisely.
              </p>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 text-sm animate-fade-in">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {diagramCode && (
          <div className="w-full space-y-5 animate-fade-in">
            {/* Snarky commentary */}
            {snarkComment && (
              <div className="snark-bubble rounded-2xl p-5 text-stone-700 text-sm italic leading-relaxed animate-fade-in">
                <span className="not-italic text-red-400 mr-1">&ldquo;</span>
                {snarkComment}
                <span className="not-italic text-red-400 ml-1">&rdquo;</span>
              </div>
            )}

            {/* The diagram */}
            <div className="diagram-card rounded-2xl p-8">
              <div className="text-xs font-medium text-stone-400 uppercase tracking-wider mb-4">Your diagram</div>
              <MermaidDiagram chart={diagramCode} />
            </div>

            {/* Mermaid source (collapsible) */}
            <details className="glass-card rounded-2xl overflow-hidden">
              <summary className="px-5 py-3.5 text-sm text-muted cursor-pointer hover:text-foreground transition-colors flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                </svg>
                View diagram source
              </summary>
              <pre className="px-5 pb-4 text-xs font-mono text-stone-600 overflow-x-auto whitespace-pre-wrap border-t border-stone-100 pt-3">
                {diagramCode}
              </pre>
            </details>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-foreground font-medium py-3 px-6 transition-all text-sm cursor-pointer hover:shadow-sm"
              >
                Diagram something else
              </button>
              <button
                onClick={() => navigator.clipboard.writeText(diagramCode)}
                className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-foreground font-medium py-3 px-6 transition-all text-sm cursor-pointer hover:shadow-sm flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
                Copy source
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-auto pt-16 pb-4 text-center text-xs text-stone-400">
          Built out of spite by someone who read one too many memos.
        </footer>
      </main>
    </div>
  );
}
