"use client";

export default function DoodleBackground() {
  return (
    <div className="doodle-bg" aria-hidden="true">
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="doodles"
            x="0"
            y="0"
            width="500"
            height="500"
            patternUnits="userSpaceOnUse"
          >
            {/* Hand-drawn box top-left area */}
            <rect
              x="30" y="30" width="80" height="50" rx="3"
              fill="none" stroke="#b8b2ad" strokeWidth="1.2"
              strokeDasharray="2,3"
            />
            <line x1="70" y1="80" x2="70" y2="110" stroke="#b8b2ad" strokeWidth="1" />
            <polygon points="65,108 70,118 75,108" fill="#b8b2ad" />

            {/* Squiggly text lines */}
            <path d="M160,45 Q170,40 180,45 Q190,50 200,45 Q210,40 220,45" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />
            <path d="M160,55 Q168,50 176,55 Q184,60 192,55 Q200,50 208,55" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />
            <path d="M160,65 Q172,60 184,65 Q196,70 205,65" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />

            {/* Flowchart diamond */}
            <polygon
              points="400,60 430,40 460,60 430,80"
              fill="none" stroke="#b8b2ad" strokeWidth="1.2"
            />
            <text x="418" y="64" fontSize="8" fill="#b8b2ad" fontFamily="sans-serif">???</text>

            {/* Arrow going right */}
            <line x1="280" y1="150" x2="340" y2="150" stroke="#b8b2ad" strokeWidth="1.2" />
            <polygon points="338,145 350,150 338,155" fill="#b8b2ad" />

            {/* Crossed-out paragraph */}
            <rect x="40" y="180" width="100" height="70" rx="2" fill="none" stroke="#c8c3bd" strokeWidth="1.1" />
            <path d="M50,195 h80 M50,205 h80 M50,215 h80 M50,225 h60" stroke="#c8c3bd" strokeWidth="1" />
            <line x1="40" y1="180" x2="140" y2="250" stroke="#dc2626" strokeWidth="1" opacity="0.2" />
            <line x1="140" y1="180" x2="40" y2="250" stroke="#dc2626" strokeWidth="1" opacity="0.2" />

            {/* Circle node */}
            <circle cx="320" cy="260" r="25" fill="none" stroke="#b8b2ad" strokeWidth="1.2" />
            <path d="M308,258 h24 M312,266 h16" stroke="#b8b2ad" strokeWidth="1" />

            {/* Arrow down from circle */}
            <line x1="320" y1="285" x2="320" y2="320" stroke="#b8b2ad" strokeWidth="1" />
            <polygon points="315,318 320,328 325,318" fill="#b8b2ad" />

            {/* Small box below */}
            <rect x="295" y="330" width="50" height="30" rx="3" fill="none" stroke="#b8b2ad" strokeWidth="1.2" />

            {/* Curly arrow */}
            <path
              d="M440,180 Q460,160 460,200 Q460,230 440,220"
              fill="none" stroke="#b8b2ad" strokeWidth="1"
            />
            <polygon points="442,224 436,216 446,218" fill="#b8b2ad" />

            {/* More text squiggles bottom area */}
            <path d="M60,380 Q75,374 90,380 Q105,386 120,380 Q135,374 150,380" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />
            <path d="M60,390 Q72,384 84,390 Q96,396 108,390 Q120,384 130,390" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />
            <path d="M60,400 Q78,394 96,400 Q114,406 125,400" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />
            <path d="M60,410 Q70,404 80,410 Q90,416 100,410" fill="none" stroke="#c8c3bd" strokeWidth="1.8" />

            {/* Tiny flowchart */}
            <rect x="380" y="340" width="40" height="24" rx="2" fill="none" stroke="#b8b2ad" strokeWidth="1" />
            <line x1="400" y1="364" x2="400" y2="380" stroke="#b8b2ad" strokeWidth="1.1" />
            <rect x="380" y="380" width="40" height="24" rx="2" fill="none" stroke="#b8b2ad" strokeWidth="1" />
            <line x1="420" y1="392" x2="450" y2="392" stroke="#b8b2ad" strokeWidth="1.1" />
            <rect x="450" y="380" width="40" height="24" rx="2" fill="none" stroke="#b8b2ad" strokeWidth="1" />

            {/* Exclamation marks */}
            <text x="230" y="340" fontSize="16" fill="#dc2626" opacity="0.12" fontFamily="sans-serif" fontWeight="bold">!!</text>

            {/* Sad memo face */}
            <rect x="200" y="420" width="70" height="50" rx="3" fill="none" stroke="#c8c3bd" strokeWidth="1" />
            <path d="M210,435 h50 M210,443 h50 M210,451 h30" stroke="#c8c3bd" strokeWidth="1.1" />
            <text x="252" y="462" fontSize="7" fill="#b8b2ad" fontFamily="sans-serif">TL;DR</text>

          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#doodles)" />
      </svg>
    </div>
  );
}
