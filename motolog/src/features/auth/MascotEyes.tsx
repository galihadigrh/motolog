"use client";

import { useEffect, useRef, useState } from "react";

interface MascotEyesProps {
  isCoveringEyes: boolean;
}

interface CharacterConfig {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  eyeOffsetY: number;
  eyeGap: number;
  eyeRadius: number;
  pupilRadius: number;
  mouthY: number;
  mouthType: "smile" | "flat" | "open";
}

// 3 karakter belakang (kiri tinggi, tengah sedang, kanan agak rendah)
// 2 karakter depan (lebih kecil & pendek)
const CHARACTERS: CharacterConfig[] = [
  // Baris belakang
  {
    id: "back-left",
    x: 45,
    y: 70,
    width: 78,
    height: 230,
    color: "#0f2e22",
    eyeOffsetY: 52,
    eyeGap: 18,
    eyeRadius: 10,
    pupilRadius: 4.5,
    mouthY: 82,
    mouthType: "smile",
  },
  {
    id: "back-mid",
    x: 130,
    y: 115,
    width: 76,
    height: 185,
    color: "#123b2b",
    eyeOffsetY: 48,
    eyeGap: 17,
    eyeRadius: 9.5,
    pupilRadius: 4.2,
    mouthY: 76,
    mouthType: "flat",
  },
  {
    id: "back-right",
    x: 214,
    y: 150,
    width: 74,
    height: 150,
    color: "#0d261c",
    eyeOffsetY: 44,
    eyeGap: 16,
    eyeRadius: 9,
    pupilRadius: 4,
    mouthY: 70,
    mouthType: "smile",
  },
  // Baris depan (kecil)
  {
    id: "front-left",
    x: 88,
    y: 210,
    width: 62,
    height: 90,
    color: "#16503a",
    eyeOffsetY: 32,
    eyeGap: 14,
    eyeRadius: 8,
    pupilRadius: 3.5,
    mouthY: 54,
    mouthType: "open",
  },
  {
    id: "front-right",
    x: 178,
    y: 222,
    width: 58,
    height: 78,
    color: "#196146",
    eyeOffsetY: 28,
    eyeGap: 13,
    eyeRadius: 7.5,
    pupilRadius: 3.2,
    mouthY: 48,
    mouthType: "smile",
  },
];

export function MascotEyes({ isCoveringEyes }: MascotEyesProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursor({ x: e.clientX, y: e.clientY, active: true });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const getPupilOffset = (eyeX: number, eyeY: number, maxMove: number) => {
    if (!cursor.active || !svgRef.current || isCoveringEyes) {
      return { dx: 0, dy: 0 };
    }

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = rect.width / 330;
    const scaleY = rect.height / 300;
    const screenEyeX = rect.left + eyeX * scaleX;
    const screenEyeY = rect.top + eyeY * scaleY;

    const deltaX = cursor.x - screenEyeX;
    const deltaY = cursor.y - screenEyeY;
    const angle = Math.atan2(deltaY, deltaX);
    const distance = Math.min(Math.hypot(deltaX, deltaY) / 40, 1) * maxMove;

    return {
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance,
    };
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-[radial-gradient(circle_at_50%_65%,rgba(0,255,136,0.12),transparent_68%)] px-6 pt-10">
      <div className="mb-auto self-start">
        <p className="text-xs font-medium uppercase tracking-widest text-[#64dff0]/80">
          ORLLAB Project
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Moto<span className="text-[#64dff0]">Log</span>
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          Pantau jadwal oli & komponen motormu tanpa ribet.
        </p>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 330 300"
        className="mt-6 h-auto w-full max-w-[340px] select-none"
        aria-hidden="true"
      >
        {CHARACTERS.map((char) => {
          const centerX = char.x + char.width / 2;
          const leftEyeX = centerX - char.eyeGap / 2;
          const rightEyeX = centerX + char.eyeGap / 2;
          const eyeY = char.y + char.eyeOffsetY;
          const maxMove = char.eyeRadius - char.pupilRadius - 1;

          const leftOffset = getPupilOffset(leftEyeX, eyeY, maxMove);
          const rightOffset = getPupilOffset(rightEyeX, eyeY, maxMove);

          return (
            <g key={char.id}>
              {/* Badan */}
              <rect
                x={char.x}
                y={char.y}
                width={char.width}
                height={char.height}
                rx={char.width / 2}
                fill={char.color}
                stroke="rgba(0, 255, 136, 0.28)"
                strokeWidth="1.5"
              />

              {/* Mata kiri */}
              <g>
                {!isCoveringEyes ? (
                  <>
                    <circle
                      cx={leftEyeX}
                      cy={eyeY}
                      r={char.eyeRadius}
                      fill="#f3f4f6"
                    />
                    <circle
                      cx={leftEyeX + leftOffset.dx}
                      cy={eyeY + leftOffset.dy}
                      r={char.pupilRadius}
                      fill="#091423"
                      className="transition-transform duration-75 ease-out"
                    />
                  </>
                ) : (
                  <path
                    d={`M ${leftEyeX - char.eyeRadius * 0.85} ${eyeY} Q ${leftEyeX} ${
                      eyeY + char.eyeRadius * 0.7
                    } ${leftEyeX + char.eyeRadius * 0.85} ${eyeY}`}
                    fill="none"
                    stroke="#64dff0"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* Mata kanan */}
              <g>
                {!isCoveringEyes ? (
                  <>
                    <circle
                      cx={rightEyeX}
                      cy={eyeY}
                      r={char.eyeRadius}
                      fill="#f3f4f6"
                    />
                    <circle
                      cx={rightEyeX + rightOffset.dx}
                      cy={eyeY + rightOffset.dy}
                      r={char.pupilRadius}
                      fill="#091423"
                      className="transition-transform duration-75 ease-out"
                    />
                  </>
                ) : (
                  <path
                    d={`M ${rightEyeX - char.eyeRadius * 0.85} ${eyeY} Q ${rightEyeX} ${
                      eyeY + char.eyeRadius * 0.7
                    } ${rightEyeX + char.eyeRadius * 0.85} ${eyeY}`}
                    fill="none"
                    stroke="#64dff0"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* Mulut (tetap diam) */}
              {char.mouthType === "smile" && (
                <path
                  d={`M ${centerX - 8} ${char.y + char.mouthY} Q ${centerX} ${
                    char.y + char.mouthY + 7
                  } ${centerX + 8} ${char.y + char.mouthY}`}
                  fill="none"
                  stroke="#d1fae5"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
              {char.mouthType === "flat" && (
                <line
                  x1={centerX - 7}
                  y1={char.y + char.mouthY}
                  x2={centerX + 7}
                  y2={char.y + char.mouthY}
                  stroke="#d1fae5"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
              {char.mouthType === "open" && (
                <ellipse
                  cx={centerX}
                  cy={char.y + char.mouthY}
                  rx="4.5"
                  ry="3.5"
                  fill="#091423"
                  stroke="#d1fae5"
                  strokeWidth="1.5"
                />
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}