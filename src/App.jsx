import { useEffect, useMemo, useState } from "react";

function toAsciiArray(str) {
  return str.split("").map((char) => char.charCodeAt(0));
}

function groupBinary(str) {
  return str.replace(/(.{8})/g, "$1 ").trim();
}

function formatHistoryTime(date) {
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function App() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("auto");
  const [history, setHistory] = useState([]);

  const particles = [
    { top: "12%", left: "10%", size: 6, delay: "0s", duration: "7s" },
    { top: "20%", left: "78%", size: 4, delay: "1s", duration: "9s" },
    { top: "72%", left: "18%", size: 5, delay: "2s", duration: "8s" },
    { top: "80%", left: "82%", size: 7, delay: "0.5s", duration: "10s" },
    { top: "42%", left: "88%", size: 3, delay: "1.5s", duration: "6s" },
    { top: "34%", left: "12%", size: 5, delay: "3s", duration: "11s" },
    { top: "58%", left: "65%", size: 4, delay: "2.2s", duration: "8.5s" },
    { top: "15%", left: "52%", size: 6, delay: "1.2s", duration: "9.5s" },
  ];

  const codeColumns = [
    { left: "3%", delay: "0s", duration: "14s", text: "01001010 10110100 00110101 01101001 11001010" },
    { left: "11%", delay: "1.2s", duration: "17s", text: "0x4A 0x7F 0x2B 0x9C 0xAA 0xBC" },
    { left: "19%", delay: "0.5s", duration: "15s", text: "ASCII 66 79 84 69 70 79 82 71 69" },
    { left: "28%", delay: "1.8s", duration: "18s", text: "10101001 00101110 11010010 01010101 11110000" },
    { left: "38%", delay: "0.8s", duration: "16s", text: "HEX AF 7C 31 D9 DE AD BE EF" },
    { left: "48%", delay: "2.2s", duration: "19s", text: "11001010 00101011 11100001 00111100 10110011" },
    { left: "58%", delay: "1.4s", duration: "15s", text: "ASCII 84 69 83 84 BYTEFORGE" },
    { left: "68%", delay: "0.3s", duration: "17s", text: "0x1A 0x2B 0x3C 0x4D 0x5E 0x6F" },
    { left: "78%", delay: "2.5s", duration: "18s", text: "11100011 01010101 00011100 01110110 10011001" },
    { left: "88%", delay: "1s", duration: "16s", text: "00110110 11000101 01010111 01001010 10110100" },
  ];

  const codeLines = [
    { top: "9%", left: "6%", text: "01010100 00110001 10101110 01001101", size: "20px", rotate: "-5deg" },
    { top: "20%", right: "7%", text: "0xDE 0xAD 0xBE 0xEF", size: "17px", rotate: "5deg" },
    { top: "32%", left: "8%", text: "ASCII 66 89 84 69 70 79 82 71 69", size: "18px", rotate: "-4deg" },
    { top: "46%", right: "10%", text: "10110011 01010110 11001100", size: "19px", rotate: "6deg" },
    { top: "59%", left: "7%", text: "HEX 1A 2B 3C 4D 5E 6F", size: "17px", rotate: "-3deg" },
    { top: "72%", right: "9%", text: "00101110 11100011 01010101", size: "18px", rotate: "4deg" },
    { top: "84%", left: "11%", text: "0x4A 0x7F 0x2B 0x9C 0xAA", size: "16px", rotate: "-5deg" },
  ];

  const results = useMemo(() => {
    if (!input) return null;

    let decimalValue;

    const isBinary = /^[01\s]+$/.test(input);
    const isDecimal = /^\d+$/.test(input);
    const isHex = /^[0-9A-Fa-f\s]+$/.test(input);

    const activeMode =
      mode === "auto"
        ? isBinary
          ? "binary"
          : isDecimal
            ? "decimal"
            : isHex
              ? "hex"
              : "ascii"
        : mode;

    try {
      if (activeMode === "ascii") {
        const asciiCodes = toAsciiArray(input);
        return {
          ascii: input,
          decimal: asciiCodes.join(" "),
          binary: asciiCodes
            .map((value) => groupBinary(value.toString(2).padStart(8, "0")))
            .join(" "),
          hex: asciiCodes.map((value) => value.toString(16).toUpperCase()).join(" "),
        };
      }

      if (activeMode === "binary") {
        decimalValue = parseInt(input.replace(/\s+/g, ""), 2);
      } else if (activeMode === "decimal") {
        decimalValue = parseInt(input, 10);
      } else if (activeMode === "hex") {
        decimalValue = parseInt(input.replace(/\s+/g, ""), 16);
      }

      if (Number.isNaN(decimalValue)) return null;

      return {
        decimal: decimalValue.toString(10),
        binary: groupBinary(decimalValue.toString(2)),
        hex: decimalValue.toString(16).toUpperCase(),
        ascii:
          decimalValue >= 0 && decimalValue <= 127
            ? String.fromCharCode(decimalValue)
            : "(non-printable)",
      };
    } catch {
      return null;
    }
  }, [input, mode]);

  useEffect(() => {
    if (!results || !input.trim()) return;

    const nextEntry = {
      input,
      mode,
      results,
      timestamp: formatHistoryTime(new Date()),
    };

    setHistory((previous) => {
      const withoutDuplicate = previous.filter((entry) => {
        return !(
          entry.input === nextEntry.input &&
          entry.mode === nextEntry.mode &&
          JSON.stringify(entry.results) === JSON.stringify(nextEntry.results)
        );
      });

      return [nextEntry, ...withoutDuplicate].slice(0, 6);
    });
  }, [input, mode, results]);

  const copy = (value) => navigator.clipboard.writeText(String(value || ""));

  return (
    <>
      <style>{`
        @keyframes floatDrift {
          0% { transform: translateY(0px) translateX(0px); opacity: 0.25; }
          50% { transform: translateY(-18px) translateX(8px); opacity: 0.7; }
          100% { transform: translateY(0px) translateX(0px); opacity: 0.25; }
        }

        @keyframes logoPulse {
          0%, 100% { filter: drop-shadow(0 0 8px rgba(56,189,248,0.45)); }
          50% { filter: drop-shadow(0 0 18px rgba(34,211,238,0.85)); }
        }

        @keyframes cardGlow {
          0%, 100% { box-shadow: 0 0 40px rgba(0,0,0,0.55), 0 0 80px rgba(56,189,248,0.08); }
          50% { box-shadow: 0 0 45px rgba(0,0,0,0.65), 0 0 95px rgba(34,211,238,0.14); }
        }

        @keyframes codeScroll {
          0% { transform: translateY(0px); opacity: 0.32; }
          50% { opacity: 0.46; }
          100% { transform: translateY(-36px); opacity: 0.32; }
        }

        @keyframes codePulse {
          0%, 100% { opacity: 0.24; }
          50% { opacity: 0.42; }
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background:
            "radial-gradient(circle at 20% 20%, rgba(59,130,246,0.18), transparent 32%), radial-gradient(circle at 78% 78%, rgba(6,182,212,0.16), transparent 34%), linear-gradient(135deg, #081226 0%, #0b1730 45%, #07101f 100%)",
          color: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "22px",
          fontFamily: "Arial, Helvetica, sans-serif",
          position: "relative",
          overflow: "hidden",
          padding: "32px 16px",
        }}
      >
        {particles.map((particle, index) => (
          <span
            key={index}
            style={{
              position: "absolute",
              top: particle.top,
              left: particle.left,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              borderRadius: "999px",
              background:
                "radial-gradient(circle, rgba(125,211,252,0.95) 0%, rgba(34,211,238,0.4) 45%, rgba(34,211,238,0) 75%)",
              boxShadow: "0 0 14px rgba(56,189,248,0.4)",
              animation: `floatDrift ${particle.duration} ease-in-out infinite`,
              animationDelay: particle.delay,
              pointerEvents: "none",
            }}
          />
        ))}

        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            overflow: "hidden",
            zIndex: 0,
          }}
        >
          {codeColumns.map((column, index) => (
            <div
              key={index}
              style={{
                position: "absolute",
                top: "-10%",
                bottom: "-10%",
                left: column.left,
                width: "160px",
                color: "rgba(148, 163, 184, 0.43)",
                fontFamily: "monospace",
                fontSize: `${14 + (index % 3) * 2}px`,
                letterSpacing: "2px",
                lineHeight: 1.9,
                textShadow: "0 0 14px rgba(56,189,248,0.1)",
                animation: `codeScroll ${column.duration} linear infinite`,
                animationDelay: column.delay,
                transform: `rotate(${index % 2 === 0 ? -7 : 7}deg)`,
                whiteSpace: "pre-wrap",
              }}
            >
              {Array(9).fill(column.text).join("\n")}
            </div>
          ))}

          {codeLines.map((line, index) => (
            <div
              key={`line-${index}`}
              style={{
                position: "absolute",
                top: line.top,
                left: line.left,
                right: line.right,
                color: "rgba(148, 163, 184, 0.43)",
                fontFamily: "monospace",
                fontSize: line.size,
                letterSpacing: "2px",
                transform: `rotate(${line.rotate})`,
                textShadow: "0 0 12px rgba(56,189,248,0.09)",
                animation: `codePulse ${7 + index}s ease-in-out infinite`,
                userSelect: "none",
                whiteSpace: "nowrap",
              }}
            >
              {line.text}
            </div>
          ))}

          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle at center, rgba(8,18,38,0) 0%, rgba(8,18,38,0.12) 45%, rgba(8,18,38,0.3) 100%)",
            }}
          />
        </div>

        <div style={{ textAlign: "center", position: "relative", zIndex: 2 }}>
          <div
            style={{
              width: "84px",
              height: "84px",
              margin: "0 auto 10px",
              animation: "logoPulse 3s ease-in-out infinite",
            }}
          >
            <svg viewBox="0 0 128 128" width="84" height="84" aria-label="ByteForge logo">
              <defs>
                <linearGradient id="bfCore" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#60A5FA" />
                  <stop offset="55%" stopColor="#22D3EE" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
                <linearGradient id="bfEdge" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.9)" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.15)" />
                </linearGradient>
              </defs>

              <path d="M64 10L104 33V79L64 118L24 95V49L64 10Z" fill="url(#bfCore)" opacity="0.95" />
              <path d="M64 22L92 38V70L64 96L36 80V48L64 22Z" fill="#0B1730" opacity="0.85" />
              <path d="M46 46L34 58L46 70" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M82 46L94 58L82 70" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M69 38L57 78" fill="none" stroke="white" strokeWidth="7" strokeLinecap="round" />
              <path d="M64 10L104 33V79L64 118L24 95V49L64 10Z" fill="none" stroke="url(#bfEdge)" strokeWidth="2.5" />
            </svg>
          </div>

          <div
            style={{
              fontSize: "34px",
              fontWeight: 800,
              letterSpacing: "1px",
              color: "#f8fafc",
              textShadow: "0 0 16px rgba(56,189,248,0.32)",
            }}
          >
            ByteForge
          </div>
          <p
            style={{
              fontSize: "12px",
              letterSpacing: "2px",
              textTransform: "uppercase",
              opacity: 0.7,
              marginTop: "6px",
            }}
          >
            Binary • Decimal • Hex • ASCII
          </p>
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: "760px",
            background: "rgba(16, 31, 58, 0.62)",
            backdropFilter: "blur(14px)",
            border: "1px solid rgba(255,255,255,0.09)",
            borderRadius: "28px",
            padding: "28px",
            animation: "cardGlow 4s ease-in-out infinite",
            position: "relative",
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              marginBottom: "18px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #3b82f6, #22d3ee)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 14px rgba(59,130,246,0.45), 0 0 28px rgba(34,211,238,0.25)",
              }}
            >
              <svg viewBox="0 0 128 128" width="34" height="34" aria-hidden="true">
                <path d="M64 10L104 33V79L64 118L24 95V49L64 10Z" fill="white" opacity="0.95" />
                <path d="M46 46L34 58L46 70" fill="none" stroke="#0B1730" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M82 46L94 58L82 70" fill="none" stroke="#0B1730" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M69 38L57 78" fill="none" stroke="#0B1730" strokeWidth="8" strokeLinecap="round" />
              </svg>
            </div>

            <div>
              <h2
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  margin: 0,
                  textShadow: "0 0 10px rgba(59,130,246,0.35)",
                }}
              >
                ByteForge Converter
              </h2>
              <p style={{ margin: "4px 0 0", opacity: 0.7, fontSize: "13px" }}>
                Fast code base conversions with live output
              </p>
            </div>
          </div>

          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            style={{
              width: "100%",
              marginBottom: "14px",
              padding: "14px 16px",
              borderRadius: "14px",
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.06)",
              color: "white",
              outline: "none",
              fontSize: "16px",
            }}
          >
            <option value="auto">Auto Detect</option>
            <option value="binary">Binary</option>
            <option value="decimal">Decimal</option>
            <option value="hex">Hex</option>
            <option value="ascii">ASCII</option>
          </select>

          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type a value to convert instantly..."
            style={{
              width: "100%",
              padding: "15px 16px",
              marginBottom: "18px",
              borderRadius: "14px",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.06)",
              color: "white",
              outline: "none",
              fontSize: "16px",
              boxSizing: "border-box",
            }}
          />

          {results && (
            <div style={{ display: "grid", gap: "12px" }}>
              {Object.entries(results).map(([key, value]) => (
                <div
                  key={key}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "14px",
                    padding: "14px 16px",
                    background: "rgba(51, 65, 85, 0.52)",
                    borderRadius: "14px",
                    boxShadow: "0 0 10px rgba(59,130,246,0.12)",
                    flexWrap: "wrap",
                  }}
                >
                  <strong style={{ textTransform: "capitalize", minWidth: "72px" }}>{key}</strong>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    <span style={{ wordBreak: "break-word", textAlign: "right", maxWidth: "100%" }}>{value}</span>
                    <button
                      onClick={() => copy(value)}
                      style={{
                        padding: "8px 12px",
                        borderRadius: "10px",
                        border: "none",
                        cursor: "pointer",
                        background: "linear-gradient(135deg, #3b82f6, #22d3ee)",
                        color: "white",
                        fontWeight: 600,
                      }}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div
            style={{
              width: "100%",
              maxWidth: "760px",
              background: "rgba(10, 20, 38, 0.5)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "22px",
              padding: "20px",
              position: "relative",
              zIndex: 2,
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "14px",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: "22px" }}>Conversion History</h3>
                <p style={{ margin: "4px 0 0", opacity: 0.7, fontSize: "13px" }}>
                  Your most recent ByteForge conversions
                </p>
              </div>
              <button
                onClick={() => setHistory([])}
                style={{
                  padding: "8px 12px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.05)",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                Clear History
              </button>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {history.map((entry, index) => (
                <div
                  key={`${entry.input}-${entry.timestamp}-${index}`}
                  style={{
                    background: "rgba(30, 41, 59, 0.72)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "16px",
                    padding: "14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "12px",
                      flexWrap: "wrap",
                      marginBottom: "8px",
                    }}
                  >
                    <strong style={{ textTransform: "capitalize" }}>
                      {entry.mode === "auto" ? "Auto Detect" : entry.mode}
                    </strong>
                    <span style={{ opacity: 0.65, fontSize: "12px" }}>{entry.timestamp}</span>
                  </div>
                  <div
                    style={{
                      fontSize: "14px",
                      opacity: 0.9,
                      marginBottom: "8px",
                      wordBreak: "break-word",
                    }}
                  >
                    <span style={{ opacity: 0.65 }}>Input:</span> {entry.input}
                  </div>
                  <div style={{ display: "grid", gap: "6px" }}>
                    {Object.entries(entry.results).map(([key, value]) => (
                      <div key={key} style={{ fontSize: "13px", wordBreak: "break-word" }}>
                        <span style={{ opacity: 0.65, textTransform: "capitalize" }}>{key}:</span> {value}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
