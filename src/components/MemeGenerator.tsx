"use client";

import { useState, useCallback } from "react";

const MEME_LINES = [
  { top: "WHEN SOMEONE SENDS A", bottom: "12-PARAGRAPH SLACK MESSAGE" },
  { top: "THAT MEETING COULD HAVE", bottom: "BEEN A DIAGRAM" },
  { top: "NOBODY:", bottom: "YOUR PM: *WRITES A 3-PAGE MEMO*" },
  { top: "ME READING YOUR", bottom: "\"QUICK UPDATE\" EMAIL" },
  { top: "CONGRATS ON YOUR NOVEL", bottom: "BUT HAVE YOU TRIED A FLOWCHART" },
  { top: "PER MY PREVIOUS EMAIL", bottom: "THIS NEEDS A DIAGRAM" },
  { top: "\"I'LL KEEP THIS BRIEF\"", bottom: "NARRATOR: THEY DID NOT" },
  { top: "WHEN THE REQUIREMENTS DOC", bottom: "IS LONGER THAN THE CODE" },
  { top: "TL;DR:", bottom: "LITERALLY EVERYTHING YOU WRITE" },
  { top: "YOUR WALL OF TEXT", bottom: "VS. ONE POINTY BOI (→)" },
];

function drawMeme(canvas: HTMLCanvasElement, line: typeof MEME_LINES[0]) {
  const ctx = canvas.getContext("2d")!;
  const w = 600;
  const h = 400;
  canvas.width = w;
  canvas.height = h;

  // Background — warm off-white with subtle paper texture feel
  ctx.fillStyle = "#faf9f7";
  ctx.fillRect(0, 0, w, h);

  // Red accent bar at top
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#dc2626");
  grad.addColorStop(1, "#ef4444");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, 6);

  // Sketchy border
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.setLineDash([]);

  // Small "frustrated face" doodle — a simple hand-drawn circle face
  ctx.save();
  ctx.strokeStyle = "#a8a29e";
  ctx.lineWidth = 1.5;
  // Head
  ctx.beginPath();
  ctx.arc(w / 2, 85, 28, 0, Math.PI * 2);
  ctx.stroke();
  // Eyes (straight lines = unamused)
  ctx.beginPath();
  ctx.moveTo(w / 2 - 10, 80); ctx.lineTo(w / 2 - 4, 80);
  ctx.moveTo(w / 2 + 4, 80); ctx.lineTo(w / 2 + 10, 80);
  ctx.stroke();
  // Mouth (flat/frown)
  ctx.beginPath();
  ctx.moveTo(w / 2 - 8, 95);
  ctx.quadraticCurveTo(w / 2, 100, w / 2 + 8, 95);
  ctx.stroke();
  ctx.restore();

  // Top text
  ctx.fillStyle = "#1c1917";
  ctx.font = "bold 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(line.top, w / 2, 155);

  // Bottom text — bigger, punchline
  ctx.font = "bold 26px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#1c1917";
  ctx.fillText(line.bottom, w / 2, 195);

  // Big stamp-style "THIS NEEDS A DIAGRAM"
  ctx.save();
  ctx.translate(w / 2, 275);
  ctx.rotate(-0.04);

  // Stamp box
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 3;
  const stampW = 380;
  const stampH = 56;
  ctx.strokeRect(-stampW / 2, -stampH / 2, stampW, stampH);

  // Inner border
  ctx.lineWidth = 1;
  ctx.strokeRect(-stampW / 2 + 4, -stampH / 2 + 4, stampW - 8, stampH - 8);

  // Stamp text
  ctx.fillStyle = "#dc2626";
  ctx.font = "bold 28px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("THIS NEEDS A DIAGRAM", 0, 1);

  ctx.restore();

  // URL at the bottom
  ctx.fillStyle = "#78716c";
  ctx.font = "500 15px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("thisneedsadiagram.com", w / 2, h - 36);

  // Tiny arrow doodles in corners for flair
  ctx.strokeStyle = "#d6d3d1";
  ctx.lineWidth = 1.2;
  // Bottom-left arrow
  ctx.beginPath();
  ctx.moveTo(40, h - 60); ctx.lineTo(60, h - 50);
  ctx.moveTo(55, h - 54); ctx.lineTo(60, h - 50); ctx.lineTo(56, h - 44);
  ctx.stroke();
  // Top-right flowchart box
  ctx.strokeRect(w - 80, 30, 40, 25);
  ctx.strokeRect(w - 80, 70, 40, 25);
  ctx.beginPath();
  ctx.moveTo(w - 60, 55); ctx.lineTo(w - 60, 70);
  ctx.stroke();
}

export default function MemeGenerator() {
  const [showMeme, setShowMeme] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);

  const canvasRef = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (canvas && showMeme) {
        drawMeme(canvas, MEME_LINES[currentLine]);
      }
    },
    [showMeme, currentLine]
  );

  const generate = () => {
    setCurrentLine(Math.floor(Math.random() * MEME_LINES.length));
    setShowMeme(true);
    setCopied(false);
  };

  const shuffle = () => {
    let next = currentLine;
    while (next === currentLine && MEME_LINES.length > 1) {
      next = Math.floor(Math.random() * MEME_LINES.length);
    }
    setCurrentLine(next);
    setCopied(false);
  };

  const copyToClipboard = async () => {
    const canvas = document.querySelector<HTMLCanvasElement>("#meme-canvas");
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob>((resolve) =>
        canvas.toBlob((b) => resolve(b!), "image/png")
      );
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: download instead
      downloadMeme();
    }
  };

  const downloadMeme = () => {
    const canvas = document.querySelector<HTMLCanvasElement>("#meme-canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "this-needs-a-diagram.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!showMeme) {
    return (
      <button
        onClick={generate}
        className="w-full rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 font-medium py-3 px-6 transition-all text-sm cursor-pointer hover:shadow-sm flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2h4" /><path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8" />
          <path d="M10.3 21H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
          <circle cx="12" cy="14" r="3" />
          <path d="M18 15v6" /><path d="M15 18h6" />
        </svg>
        Generate a meme to passive-aggressively share
      </button>
    );
  }

  return (
    <div className="w-full space-y-3 animate-fade-in">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <canvas
          id="meme-canvas"
          ref={canvasRef}
          className="w-full rounded-lg"
          style={{ imageRendering: "auto" }}
        />
      </div>
      <div className="flex gap-2">
        <button
          onClick={shuffle}
          className="flex-1 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 font-medium py-2.5 px-4 transition-all text-sm cursor-pointer hover:shadow-sm flex items-center justify-center gap-1.5"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22" />
            <path d="m18 2 4 4-4 4" /><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2" />
            <path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8" /><path d="m18 14 4 4-4 4" />
          </svg>
          Shuffle
        </button>
        <button
          onClick={copyToClipboard}
          className="flex-1 rounded-xl bg-accent hover:bg-accent-hover text-white font-medium py-2.5 px-4 transition-all text-sm cursor-pointer flex items-center justify-center gap-1.5"
        >
          {copied ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
              </svg>
              Copy to clipboard
            </>
          )}
        </button>
        <button
          onClick={downloadMeme}
          className="rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-600 font-medium py-2.5 px-4 transition-all text-sm cursor-pointer hover:shadow-sm flex items-center justify-center"
          title="Download"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" />
          </svg>
        </button>
      </div>
      <button
        onClick={() => setShowMeme(false)}
        className="w-full text-xs text-stone-400 hover:text-stone-600 transition-colors cursor-pointer py-1"
      >
        Hide meme
      </button>
    </div>
  );
}
