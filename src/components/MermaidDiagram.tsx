"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  fontFamily: "var(--font-geist-sans), Arial, Helvetica, sans-serif",
  flowchart: {
    htmlLabels: true,
    curve: "basis",
    padding: 12,
  },
  themeVariables: {
    primaryColor: "#f5f5f4",
    primaryBorderColor: "#a8a29e",
    primaryTextColor: "#1c1917",
    lineColor: "#78716c",
    secondaryColor: "#fef2f2",
    tertiaryColor: "#f0fdf4",
  },
});

let renderCounter = 0;

export default function MermaidDiagram({ chart }: { chart: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current || !chart) return;

    const render = async () => {
      try {
        setError(null);
        const id = `mermaid-${++renderCounter}`;
        const { svg } = await mermaid.render(id, chart);
        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        setError(
          "The diagram syntax had a hiccup. Even AI isn't perfect — but it's still better than your memo."
        );
        console.error("Mermaid render error:", err);
      }
    };

    render();
  }, [chart]);

  if (error) {
    return (
      <div className="text-sm text-red-600 bg-red-50 rounded-lg p-4">
        {error}
        <pre className="mt-2 text-xs text-stone-500 whitespace-pre-wrap font-mono">
          {chart}
        </pre>
      </div>
    );
  }

  return <div ref={containerRef} className="mermaid-output w-full" />;
}
