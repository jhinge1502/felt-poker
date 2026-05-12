"use client";

import { useState } from "react";

type Shape = {
  id: string;
  code: string;
  name: string;
  tag: string;
  profile: string;
  outerPath: string;
  innerPath: string;
  power: number;
  spin: number;
  forgiveness: number;
};

type Finish = {
  id: string;
  name: string;
  hex: string;
  tint: string;
  note: string;
};

const shapes: Shape[] = [
  {
    id: "elongated",
    code: "E-01",
    name: "Elongated",
    tag: "attack shape",
    profile: "Longer reach and a sharper finishing window for faster hands and more aggressive put-aways.",
    outerPath:
      "M284 74C236 89 206 141 206 217V426C206 530 274 598 360 598C446 598 514 530 514 426V217C514 141 484 89 436 74C414 67 389 62 360 62C331 62 306 67 284 74Z",
    innerPath:
      "M300 98C259 110 236 153 236 223V418C236 505 290 567 360 567C430 567 484 505 484 418V223C484 153 461 110 420 98C402 93 381 89 360 89C339 89 318 93 300 98Z",
    power: 92,
    spin: 88,
    forgiveness: 74,
  },
  {
    id: "standard",
    code: "S-01",
    name: "Standard",
    tag: "all-court shape",
    profile: "A cleaner midpoint between reach and forgiveness for resets, counters, and faster transition play.",
    outerPath:
      "M254 82C204 106 182 152 182 220V430C182 538 263 612 360 612C457 612 538 538 538 430V220C538 152 516 106 466 82C435 67 399 60 360 60C321 60 285 67 254 82Z",
    innerPath:
      "M272 109C230 126 212 166 212 226V422C212 510 276 581 360 581C444 581 508 510 508 422V226C508 166 490 126 448 109C422 99 392 93 360 93C328 93 298 99 272 109Z",
    power: 86,
    spin: 83,
    forgiveness: 85,
  },
  {
    id: "widebody",
    code: "W-01",
    name: "Widebody",
    tag: "control shape",
    profile: "A broader face for the most forgiving sweet spot while still keeping the paddle visually compact and premium.",
    outerPath:
      "M228 92C184 120 168 164 168 226V428C168 545 255 620 360 620C465 620 552 545 552 428V226C552 164 536 120 492 92C454 68 410 56 360 56C310 56 266 68 228 92Z",
    innerPath:
      "M249 118C212 139 198 177 198 233V419C198 513 267 590 360 590C453 590 522 513 522 419V233C522 177 508 139 471 118C439 100 401 92 360 92C319 92 281 100 249 118Z",
    power: 79,
    spin: 76,
    forgiveness: 94,
  },
];

const faceFinishes: Finish[] = [
  {
    id: "ember",
    name: "Ember carbon",
    hex: "#cf5225",
    tint: "#ff8a55",
    note: "A hotter launch colorway with more energy under direct light.",
  },
  {
    id: "graphite",
    name: "Graphite smoke",
    hex: "#202b39",
    tint: "#5a6776",
    note: "The quiet premium option with the most technical overall stance.",
  },
  {
    id: "glacier",
    name: "Glacier mint",
    hex: "#7fb7b2",
    tint: "#d7f5ee",
    note: "A colder contrast that keeps the build fresh without going soft.",
  },
];

const handleWraps: Finish[] = [
  {
    id: "sand",
    name: "Sand wrap",
    hex: "#c69967",
    tint: "#f6d7ae",
    note: "Warmer wrap tone with a more heritage equipment feel.",
  },
  {
    id: "ink",
    name: "Night wrap",
    hex: "#121c28",
    tint: "#3a4d63",
    note: "The most technical grip option and the cleanest match with graphite edges.",
  },
  {
    id: "ash",
    name: "Ash wrap",
    hex: "#6c757f",
    tint: "#c8d0d6",
    note: "Cool neutral wrap for a lighter visual balance through the handle.",
  },
];

const edgeGuards: Finish[] = [
  {
    id: "shadow",
    name: "Shadow edge",
    hex: "#0f1823",
    tint: "#324155",
    note: "A darker frame that makes the face finish carry the full visual load.",
  },
  {
    id: "signal",
    name: "Signal edge",
    hex: "#ff6a2b",
    tint: "#ffb083",
    note: "Bright perimeter contrast that adds more heat around the silhouette.",
  },
  {
    id: "ice",
    name: "Ice edge",
    hex: "#e8ecef",
    tint: "#ffffff",
    note: "The crispest frame and the highest top-line contrast against dark faces.",
  },
];

function ControlGroup({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/10 bg-white/4 p-4">
      <p className="section-kicker text-[var(--accent)]">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{subtitle}</p>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function MetricBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white/68">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="metric-track">
        <div className="metric-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function PaddleStage({
  shape,
  face,
  handle,
  edge,
}: {
  shape: Shape;
  face: Finish;
  handle: Finish;
  edge: Finish;
}) {
  const edgeGradientId = `edge-${edge.id}`;
  const faceGradientId = `face-${face.id}`;
  const handleGradientId = `handle-${handle.id}`;
  const handleStripeId = `handle-stripe-${handle.id}`;
  const weaveId = `weave-${face.id}`;
  const sheenId = `sheen-${face.id}`;
  const throatPath =
    "M328 530C328 500 342 482 360 482C378 482 392 500 392 530V607H328V530Z";

  return (
    <div className="overflow-hidden rounded-[2rem] border border-white/8 bg-[linear-gradient(180deg,#162436,#0c141d)]">
      <div className="relative isolate">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_28%_12%,rgba(255,255,255,0.1),transparent_22%),radial-gradient(circle_at_75%_82%,rgba(255,106,43,0.12),transparent_18%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent_32%)]" />
        <div className="pointer-events-none absolute inset-5 rounded-[1.6rem] border border-white/8" />
        <div className="pointer-events-none absolute inset-8 rounded-[1.35rem] border border-white/5" />

        <div className="absolute left-6 top-6 flex flex-wrap gap-2">
          <span className="spec-pill text-[0.68rem] text-white/60">
            {shape.code} / {shape.tag}
          </span>
          <span className="spec-pill text-[0.68rem] text-white/60">
            {face.name} / {edge.name}
          </span>
        </div>

        <div className="relative flex min-h-[35rem] items-center justify-center px-4 py-10 sm:px-8">
          <svg viewBox="0 0 720 860" className="w-full max-w-[35rem] overflow-visible">
            <defs>
              <linearGradient id={edgeGradientId} x1="0" y1="60" x2="0" y2="760">
                <stop offset="0%" stopColor={edge.tint} />
                <stop offset="100%" stopColor={edge.hex} />
              </linearGradient>
              <linearGradient id={faceGradientId} x1="170" y1="80" x2="520" y2="610">
                <stop offset="0%" stopColor={face.tint} />
                <stop offset="45%" stopColor={face.hex} />
                <stop offset="100%" stopColor={face.hex} />
              </linearGradient>
              <linearGradient id={handleGradientId} x1="330" y1="600" x2="390" y2="780">
                <stop offset="0%" stopColor={handle.tint} />
                <stop offset="100%" stopColor={handle.hex} />
              </linearGradient>
              <linearGradient id={handleStripeId} x1="337" y1="612" x2="383" y2="766">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.22)" />
              </linearGradient>
              <linearGradient id={sheenId} x1="235" y1="120" x2="470" y2="470">
                <stop offset="0%" stopColor="rgba(255,255,255,0.34)" />
                <stop offset="35%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
              <pattern id={weaveId} width="18" height="18" patternUnits="userSpaceOnUse">
                <path
                  d="M0 0H18M0 9H18M0 18H18"
                  stroke="rgba(255,255,255,0.24)"
                  strokeWidth="0.8"
                />
                <path
                  d="M0 0V18M9 0V18M18 0V18"
                  stroke="rgba(0,0,0,0.14)"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>

            <ellipse cx="372" cy="762" rx="190" ry="58" fill="rgba(0,0,0,0.34)" />

            <g transform="translate(90 48) rotate(16 360 360)" opacity="0.34">
              <path d={shape.outerPath} fill="#0c131d" />
              <path d={shape.innerPath} fill="#121c29" />
              <path d={throatPath} fill="#0f1824" />
              <rect x="329" y="600" width="62" height="176" rx="29" fill="#0f1824" />
            </g>

            <g
              transform="translate(0 18) rotate(-12 360 390)"
              style={{ filter: "drop-shadow(0 42px 70px rgba(0,0,0,0.52))" }}
            >
              <path
                d={shape.outerPath}
                fill={`url(#${edgeGradientId})`}
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="3"
              />
              <path
                d={shape.innerPath}
                fill={`url(#${faceGradientId})`}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2.5"
              />
              <path d={shape.innerPath} fill={`url(#${weaveId})`} opacity="0.2" />
              <path d={shape.innerPath} fill={`url(#${sheenId})`} opacity="0.22" />

              <path
                d="M290 212C290 177 319 154 360 154C401 154 430 177 430 212C430 247 401 270 360 270C319 270 290 247 290 212Z"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2.5"
              />
              <path
                d="M255 332H465"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2.5"
              />
              <path
                d="M360 186V458"
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="2"
              />

              <path
                d={throatPath}
                fill={`url(#${edgeGradientId})`}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="2.5"
              />
              <rect
                x="329"
                y="600"
                width="62"
                height="176"
                rx="29"
                fill={`url(#${handleGradientId})`}
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2"
              />
              <rect
                x="337"
                y="612"
                width="46"
                height="154"
                rx="22"
                fill={`url(#${handleStripeId})`}
              />
              <path
                d="M337 627H383M337 650H383M337 673H383M337 696H383M337 719H383M337 742H383"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="4"
              />
              <rect x="340" y="772" width="40" height="18" rx="9" fill="rgba(11,16,22,0.88)" />
              <circle cx="360" cy="781" r="5" fill="rgba(255,255,255,0.28)" />

              <text
                x="360"
                y="442"
                textAnchor="middle"
                fill="rgba(255,255,255,0.2)"
                fontFamily="var(--font-barlow-condensed), sans-serif"
                fontSize="72"
                letterSpacing="0.18em"
              >
                COURT/91
              </text>
              <text
                x="360"
                y="480"
                textAnchor="middle"
                fill="rgba(255,255,255,0.34)"
                fontFamily="var(--font-sora), sans-serif"
                fontSize="18"
                letterSpacing="0.22em"
              >
                INDIA DROP 01
              </text>
            </g>
          </svg>
        </div>

        <div className="relative border-t border-white/8 px-5 py-5">
          <div className="grid gap-4 lg:grid-cols-[1fr_0.96fr]">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: "Face", value: face.name, color: face.hex, tint: face.tint },
                { label: "Wrap", value: handle.name, color: handle.hex, tint: handle.tint },
                { label: "Edge", value: edge.name, color: edge.hex, tint: edge.tint },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.25rem] border border-white/10 bg-white/4 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/18"
                      style={{
                        background: `linear-gradient(135deg, ${item.tint}, ${item.color})`,
                      }}
                    />
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-white/54">
                      {item.label}
                    </p>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-[1.25rem] border border-white/10 bg-white/4 p-4">
              <div className="grid gap-3">
                <MetricBar label="Power" value={shape.power} />
                <MetricBar label="Spin" value={shape.spin} />
                <MetricBar label="Forgiveness" value={shape.forgiveness} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PaddleConfigurator() {
  const [shapeId, setShapeId] = useState(shapes[0].id);
  const [faceId, setFaceId] = useState(faceFinishes[0].id);
  const [handleId, setHandleId] = useState(handleWraps[1].id);
  const [edgeId, setEdgeId] = useState(edgeGuards[0].id);

  const shape = shapes.find((item) => item.id === shapeId) ?? shapes[0];
  const face = faceFinishes.find((item) => item.id === faceId) ?? faceFinishes[0];
  const handle = handleWraps.find((item) => item.id === handleId) ?? handleWraps[0];
  const edge = edgeGuards.find((item) => item.id === edgeId) ?? edgeGuards[0];

  return (
    <section className="dark-shell rounded-[2.4rem] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="section-kicker text-[var(--accent)]">Design lab</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-[0.9] text-[var(--foreground)] sm:text-6xl">
            Tune the build.
          </h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)] sm:text-base">
            Swap silhouette, face tone, grip wrap, and edge guard inside a
            tighter, more product-forward stage.
          </p>
        </div>

        <div className="rounded-full border border-white/10 bg-white/4 px-4 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
          Selected / {shape.code} / {face.name}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.16fr)_22rem]">
        <PaddleStage shape={shape} face={face} handle={handle} edge={edge} />

        <div className="space-y-4">
          <section className="rounded-[1.5rem] border border-white/10 bg-white/4 p-5">
            <p className="section-kicker text-[var(--accent)]">Selected build</p>
            <h3 className="mt-2 font-display text-4xl uppercase text-[var(--foreground)]">
              {shape.name}
            </h3>
            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
              {shape.profile}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                `${shape.power} power`,
                `${shape.spin} spin`,
                `${shape.forgiveness} forgiveness`,
              ].map((item) => (
                <span key={item} className="spec-pill text-[0.68rem] text-white/64">
                  {item}
                </span>
              ))}
            </div>
          </section>

          <ControlGroup
            title="Shape"
            subtitle="Keep the launch focused on three distinct performance profiles."
          >
            <div className="grid gap-3">
              {shapes.map((item) => {
                const selected = item.id === shape.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setShapeId(item.id)}
                    className={`rounded-[1.35rem] border p-4 text-left ${
                      selected
                        ? "border-[var(--accent)] bg-[rgba(255,106,43,0.1)]"
                        : "border-white/10 bg-white/4 hover:border-white/20 hover:bg-white/6"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="section-kicker text-white/48">{item.code}</p>
                        <p className="mt-2 text-xl font-semibold text-[var(--foreground)]">
                          {item.name}
                        </p>
                        <p className="mt-1 text-sm text-[var(--muted)]">{item.tag}</p>
                      </div>
                      <span className="font-display text-4xl uppercase text-white/24">
                        {item.name.slice(0, 1)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </ControlGroup>

          <ControlGroup
            title="Face finish"
            subtitle="The face should carry most of the personality in the build."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {faceFinishes.map((item) => {
                const selected = item.id === face.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFaceId(item.id)}
                    className={`rounded-[1.25rem] border p-3 text-left ${
                      selected
                        ? "border-[var(--accent)] bg-white/8"
                        : "border-white/10 bg-white/4 hover:border-white/20"
                    }`}
                  >
                    <span
                      className="block h-16 rounded-[0.95rem]"
                      style={{
                        background: `linear-gradient(145deg, ${item.tint}, ${item.hex})`,
                      }}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                      {item.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </ControlGroup>

          <ControlGroup
            title="Grip wrap"
            subtitle="Smaller than the face, but critical for making the build feel intentional."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {handleWraps.map((item) => {
                const selected = item.id === handle.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setHandleId(item.id)}
                    className={`rounded-[1.25rem] border p-3 text-left ${
                      selected
                        ? "border-[var(--accent)] bg-white/8"
                        : "border-white/10 bg-white/4 hover:border-white/20"
                    }`}
                  >
                    <span
                      className="block h-16 rounded-[0.95rem]"
                      style={{
                        background: `repeating-linear-gradient(180deg, ${item.tint} 0 12px, ${item.hex} 12px 24px)`,
                      }}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                      {item.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </ControlGroup>

          <ControlGroup
            title="Edge guard"
            subtitle="Use the frame to either sharpen contrast or keep the whole build quiet."
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {edgeGuards.map((item) => {
                const selected = item.id === edge.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEdgeId(item.id)}
                    className={`rounded-[1.25rem] border p-3 text-left ${
                      selected
                        ? "border-[var(--accent)] bg-white/8"
                        : "border-white/10 bg-white/4 hover:border-white/20"
                    }`}
                  >
                    <span
                      className="block h-16 rounded-[0.95rem]"
                      style={{
                        background: `linear-gradient(145deg, ${item.tint}, ${item.hex})`,
                      }}
                    />
                    <p className="mt-3 text-sm font-semibold text-[var(--foreground)]">
                      {item.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </ControlGroup>
        </div>
      </div>
    </section>
  );
}
