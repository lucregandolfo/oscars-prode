import { useState, useEffect } from "react";
import { db } from "./firebase";
import { ref, set, onValue } from "firebase/database";

const CATEGORIES = [
  {
    id: "pelicula", label: "Mejor Película", icon: "01",
    nominees: [
      { id: "sinners", name: "Sinners", fav: true },
      { id: "one_battle", name: "One Battle After Another" },
      { id: "frankenstein", name: "Frankenstein" },
      { id: "marty", name: "Marty Supreme" },
      { id: "hamnet", name: "Hamnet" },
      { id: "sentimental", name: "Sentimental Value" },
      { id: "train", name: "Train Dreams" },
      { id: "secret_agent", name: "The Secret Agent" },
      { id: "f1", name: "F1: The Movie" },
    ],
  },
  {
    id: "director", label: "Mejor Director/a", icon: "02",
    nominees: [
      { id: "pta", name: "Paul Thomas Anderson", fav: true },
      { id: "coogler", name: "Ryan Coogler" },
      { id: "zhao", name: "Chloé Zhao" },
      { id: "trier", name: "Joachim Trier" },
      { id: "safdie", name: "Josh Safdie" },
    ],
  },
  {
    id: "actor", label: "Mejor Actor", icon: "03",
    nominees: [
      { id: "jordan", name: "Michael B. Jordan", fav: true },
      { id: "chalamet", name: "Timothée Chalamet" },
      { id: "dicaprio", name: "Leonardo DiCaprio" },
      { id: "hawke", name: "Ethan Hawke" },
      { id: "moura", name: "Wagner Moura" },
    ],
  },
  {
    id: "actriz", label: "Mejor Actriz", icon: "04",
    nominees: [
      { id: "buckley", name: "Jessie Buckley", fav: true },
      { id: "byrne", name: "Rose Byrne" },
      { id: "stone", name: "Emma Stone" },
      { id: "hudson", name: "Kate Hudson" },
      { id: "reinsve", name: "Renate Reinsve" },
    ],
  },
  {
    id: "internacional", label: "Internacional", icon: "05",
    nominees: [
      { id: "sentimental_no", name: "Sentimental Value 🇳🇴", fav: true },
      { id: "secret_br", name: "The Secret Agent 🇧🇷" },
      { id: "accident_ir", name: "It Was Just an Accident 🇮🇷" },
      { id: "mastermind_pt", name: "The Mastermind 🇵🇹" },
      { id: "choice_kr", name: "No Other Choice 🇰🇷" },
    ],
  },
];

const ADMIN_PIN = "oscar26";

export default function App() {
  const [tab, setTab] = useState("vote");
  const [userName, setUserName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [votes, setVotes] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [allVotes, setAllVotes] = useState({});
  const [winners, setWinners] = useState({});
  const [adminPin, setAdminPin] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminMsg, setAdminMsg] = useState("");
  const [winnerDraft, setWinnerDraft] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const votesRef = ref(db, "votes");
    const winnersRef = ref(db, "winners");
    const unsubVotes = onValue(votesRef, (snap) => {
      if (snap.exists()) setAllVotes(snap.val());
    });
    const unsubWinners = onValue(winnersRef, (snap) => {
      if (snap.exists()) setWinners(snap.val());
    });
    return () => { unsubVotes(); unsubWinners(); };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleSubmitVotes = async () => {
    if (Object.keys(votes).length < CATEGORIES.length) {
      showToast("Completá todas las categorías");
      return;
    }
    setLoading(true);
    try {
      await set(ref(db, `votes/${userName}`), votes);
      setSubmitted(true);
      showToast("Votos guardados ✓");
    } catch {
      showToast("Error al guardar. Intentá de nuevo.");
    }
    setLoading(false);
  };

  const handleAdminLogin = () => {
    if (adminPin === ADMIN_PIN) {
      setAdminUnlocked(true);
      const draft = {};
      CATEGORIES.forEach((c) => { draft[c.id] = winners[c.id] || ""; });
      setWinnerDraft(draft);
    } else {
      setAdminMsg("PIN incorrecto");
    }
  };

  const handleSaveWinners = async () => {
    setLoading(true);
    try {
      await set(ref(db, "winners"), winnerDraft);
      setWinners(winnerDraft);
      showToast("Ganadores publicados ✓");
    } catch {
      showToast("Error al guardar.");
    }
    setLoading(false);
  };

  const calcScore = (userVotes) => {
    if (!Object.keys(winners).length) return null;
    return CATEGORIES.reduce((acc, c) => acc + (winners[c.id] && userVotes[c.id] === winners[c.id] ? 1 : 0), 0);
  };

  const rankingData = Object.entries(allVotes)
    .map(([name, v]) => ({ name, score: calcScore(v), votes: v }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  const winnersReady = Object.values(winners).filter(Boolean).length === CATEGORIES.length;
  const progress = Object.keys(votes).length;

  return (
    <div style={{ minHeight: "100vh", background: "#0c0c0e", fontFamily: "'DM Sans', sans-serif", color: "#e2d5be" }}>

      {/* Grain overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
        opacity: 0.4
      }} />

      {/* Gold line top */}
      <div style={{ height: "2px", background: "linear-gradient(90deg, transparent, #c9a227 30%, #e8c84a 50%, #c9a227 70%, transparent)", position: "relative", zIndex: 1 }} />

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 24, left: "50%", transform: "translateX(-50%)",
          background: "#c9a227", color: "#0c0c0e", padding: "10px 24px",
          fontSize: "13px", fontWeight: 600, letterSpacing: "0.5px",
          zIndex: 1000, whiteSpace: "nowrap"
        }}>
          {toast}
        </div>
      )}

      <div style={{ position: "relative", zIndex: 1, maxWidth: "620px", margin: "0 auto", padding: "0 20px 80px" }}>

        {/* Header */}
        <div style={{ padding: "52px 0 40px", borderBottom: "1px solid rgba(201,162,39,0.12)" }}>
          <div style={{ fontSize: "10px", letterSpacing: "5px", color: "#6a5c3a", marginBottom: "16px", textTransform: "uppercase" }}>
            Academy Awards — 2026
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(36px, 7vw, 56px)",
            fontWeight: 400,
            color: "#e2d5be",
            lineHeight: 1,
            margin: "0 0 6px",
            letterSpacing: "-1px"
          }}>
            Prode
          </h1>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(36px, 7vw, 56px)",
            fontWeight: 700,
            fontStyle: "italic",
            background: "linear-gradient(135deg, #c9a227, #f0d060 50%, #c9a227)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1,
            letterSpacing: "-1px"
          }}>
            Oscars.
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0", marginTop: "32px", marginBottom: "40px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          {[{ id: "vote", label: "Votar" }, { id: "ranking", label: "Ranking" }, { id: "admin", label: "Admin" }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: "10px 24px 12px",
              background: "none", border: "none",
              borderBottom: `2px solid ${tab === t.id ? "#c9a227" : "transparent"}`,
              color: tab === t.id ? "#c9a227" : "#4a3e28",
              fontSize: "12px", fontWeight: 600, letterSpacing: "2px",
              textTransform: "uppercase", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
              marginBottom: "-1px", transition: "all 0.15s"
            }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* ── VOTE TAB ── */}
        {tab === "vote" && (
          <>
            {!userName ? (
              <div style={{ paddingTop: "16px" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", marginBottom: "6px" }}>
                  ¿Quién sos?
                </div>
                <div style={{ fontSize: "13px", color: "#5a4e32", marginBottom: "28px" }}>
                  Ingresá tu nombre para empezar a votar
                </div>
                <input
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && nameInput.trim() && setUserName(nameInput.trim())}
                  placeholder="Tu nombre..."
                  style={{
                    width: "100%", padding: "16px 0",
                    background: "none", border: "none",
                    borderBottom: "1px solid rgba(201,162,39,0.3)",
                    color: "#e2d5be", fontSize: "18px",
                    fontFamily: "'DM Sans', sans-serif",
                    outline: "none", marginBottom: "32px"
                  }}
                />
                <button
                  onClick={() => nameInput.trim() && setUserName(nameInput.trim())}
                  style={{
                    padding: "14px 40px",
                    background: "linear-gradient(135deg, #c9a227, #a07818)",
                    border: "none", color: "#0c0c0e",
                    fontWeight: 700, fontSize: "12px",
                    letterSpacing: "2px", textTransform: "uppercase",
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
                  }}
                >
                  Entrar
                </button>
              </div>
            ) : submitted ? (
              <div style={{ paddingTop: "16px" }}>
                <div style={{ fontSize: "10px", letterSpacing: "4px", color: "#6a5c3a", marginBottom: "24px", textTransform: "uppercase" }}>
                  Votos de {userName}
                </div>
                {CATEGORIES.map(cat => {
                  const chosen = cat.nominees.find(n => n.id === votes[cat.id]);
                  return (
                    <div key={cat.id} style={{
                      display: "flex", justifyContent: "space-between",
                      alignItems: "baseline", padding: "14px 0",
                      borderBottom: "1px solid rgba(255,255,255,0.05)"
                    }}>
                      <span style={{ fontSize: "11px", color: "#4a3e28", letterSpacing: "1px", textTransform: "uppercase" }}>
                        {cat.label}
                      </span>
                      <span style={{ fontSize: "14px", color: "#c9a227", fontWeight: 500 }}>
                        {chosen?.name}
                      </span>
                    </div>
                  );
                })}
                <div style={{ marginTop: "32px", fontSize: "12px", color: "#4a3e28", textAlign: "center" }}>
                  Tus predicciones están guardadas. Buena suerte 🏆
                </div>
              </div>
            ) : (
              <div>
                {/* Progress */}
                <div style={{ marginBottom: "36px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontSize: "11px", color: "#4a3e28", letterSpacing: "1px", textTransform: "uppercase" }}>
                      Progreso
                    </span>
                    <span style={{ fontSize: "11px", color: progress === CATEGORIES.length ? "#c9a227" : "#4a3e28" }}>
                      {progress}/{CATEGORIES.length}
                    </span>
                  </div>
                  <div style={{ height: "2px", background: "rgba(255,255,255,0.06)" }}>
                    <div style={{
                      height: "100%", background: "linear-gradient(90deg, #c9a227, #e8c84a)",
                      width: `${(progress / CATEGORIES.length) * 100}%`,
                      transition: "width 0.3s ease"
                    }} />
                  </div>
                </div>

                {CATEGORIES.map((cat, idx) => (
                  <div key={cat.id} style={{ marginBottom: "40px" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "12px", marginBottom: "16px" }}>
                      <span style={{ fontSize: "10px", color: "#3a3020", fontWeight: 600 }}>{cat.icon}</span>
                      <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "17px", color: "#e2d5be" }}>
                        {cat.label}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      {cat.nominees.map(n => {
                        const selected = votes[cat.id] === n.id;
                        return (
                          <button key={n.id} onClick={() => setVotes(v => ({ ...v, [cat.id]: n.id }))} style={{
                            padding: "13px 16px",
                            background: selected ? "rgba(201,162,39,0.08)" : "rgba(255,255,255,0.02)",
                            border: `1px solid ${selected ? "rgba(201,162,39,0.35)" : "rgba(255,255,255,0.04)"}`,
                            color: selected ? "#e8c84a" : "#7a6a4a",
                            fontSize: "14px", fontFamily: "'DM Sans', sans-serif",
                            cursor: "pointer", textAlign: "left",
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            transition: "all 0.12s"
                          }}>
                            <span>{n.name}</span>
                            <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                              {n.fav && (
                                <span style={{
                                  fontSize: "9px", padding: "2px 6px",
                                  border: "1px solid rgba(201,162,39,0.25)",
                                  color: "#7a6a3a", letterSpacing: "1.5px", textTransform: "uppercase"
                                }}>
                                  fav
                                </span>
                              )}
                              {selected && (
                                <span style={{ color: "#c9a227", fontSize: "10px" }}>◆</span>
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div style={{ paddingTop: "8px", borderTop: "1px solid rgba(201,162,39,0.1)" }}>
                  <button
                    onClick={handleSubmitVotes}
                    disabled={loading || progress < CATEGORIES.length}
                    style={{
                      width: "100%", padding: "18px",
                      background: progress === CATEGORIES.length
                        ? "linear-gradient(135deg, #c9a227, #a07818)"
                        : "rgba(255,255,255,0.03)",
                      border: `1px solid ${progress === CATEGORIES.length ? "transparent" : "rgba(255,255,255,0.06)"}`,
                      color: progress === CATEGORIES.length ? "#0c0c0e" : "#3a3020",
                      fontWeight: 700, fontSize: "12px",
                      letterSpacing: "2.5px", textTransform: "uppercase",
                      cursor: progress === CATEGORIES.length ? "pointer" : "not-allowed",
                      fontFamily: "'DM Sans', sans-serif",
                      transition: "all 0.2s"
                    }}
                  >
                    {loading ? "Guardando..." : "Confirmar predicciones"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ── RANKING TAB ── */}
        {tab === "ranking" && (
          <div>
            <div style={{ fontSize: "12px", color: "#4a3e28", marginBottom: "32px", fontStyle: "italic" }}>
              {winnersReady
                ? `${rankingData.length} participante${rankingData.length !== 1 ? "s" : ""} — puntaje final`
                : "Los puntajes se revelan cuando el admin publique los ganadores"}
            </div>

            {rankingData.length === 0 ? (
              <div style={{ color: "#3a3020", fontSize: "14px", paddingTop: "20px" }}>
                Todavía no hay participantes.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
                {rankingData.map((entry, i) => (
                  <div key={entry.name} style={{
                    display: "flex", alignItems: "center", gap: "20px",
                    padding: "18px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)"
                  }}>
                    <div style={{
                      fontSize: "11px", color: i === 0 && winnersReady ? "#c9a227" : "#3a3020",
                      fontWeight: 600, width: "20px", flexShrink: 0
                    }}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: "15px", marginBottom: "6px", color: "#e2d5be" }}>
                        {entry.name}
                      </div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                        {CATEGORIES.map(cat => {
                          const chosen = cat.nominees.find(n => n.id === entry.votes[cat.id]);
                          const correct = winnersReady && winners[cat.id] === entry.votes[cat.id];
                          const wrong = winnersReady && winners[cat.id] && !correct;
                          return (
                            <span key={cat.id} style={{
                              fontSize: "11px", padding: "3px 8px",
                              background: correct ? "rgba(100,180,100,0.08)" : wrong ? "rgba(180,80,80,0.06)" : "rgba(255,255,255,0.04)",
                              color: correct ? "#80c880" : wrong ? "#c88080" : "#5a4e32",
                              border: `1px solid ${correct ? "rgba(100,180,100,0.15)" : wrong ? "rgba(180,80,80,0.12)" : "rgba(255,255,255,0.05)"}`
                            }}>
                              {chosen?.name || "—"}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    {winnersReady && (
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        <div style={{
                          fontFamily: "'Playfair Display', serif",
                          fontSize: "32px", fontWeight: 700,
                          background: "linear-gradient(135deg, #c9a227, #e8c84a)",
                          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                          lineHeight: 1
                        }}>
                          {entry.score}
                        </div>
                        <div style={{ fontSize: "9px", color: "#4a3e28", letterSpacing: "2px", textTransform: "uppercase" }}>
                          pts
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── ADMIN TAB ── */}
        {tab === "admin" && (
          <div>
            {!adminUnlocked ? (
              <div style={{ paddingTop: "16px" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", marginBottom: "6px" }}>
                  Acceso admin
                </div>
                <div style={{ fontSize: "13px", color: "#5a4e32", marginBottom: "32px" }}>
                  Ingresá el PIN para cargar los ganadores
                </div>
                <input
                  type="password"
                  value={adminPin}
                  onChange={e => setAdminPin(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleAdminLogin()}
                  placeholder="PIN..."
                  style={{
                    width: "100%", padding: "16px 0",
                    background: "none", border: "none",
                    borderBottom: "1px solid rgba(201,162,39,0.3)",
                    color: "#e2d5be", fontSize: "24px",
                    fontFamily: "'DM Sans', sans-serif",
                    outline: "none", marginBottom: "8px",
                    letterSpacing: "8px", textAlign: "center"
                  }}
                />
                {adminMsg && (
                  <div style={{ fontSize: "12px", color: "#c88080", marginBottom: "24px", textAlign: "center" }}>
                    {adminMsg}
                  </div>
                )}
                <div style={{ marginTop: "24px" }}>
                  <button onClick={handleAdminLogin} style={{
                    padding: "14px 40px",
                    background: "linear-gradient(135deg, #c9a227, #a07818)",
                    border: "none", color: "#0c0c0e",
                    fontWeight: 700, fontSize: "12px",
                    letterSpacing: "2px", textTransform: "uppercase",
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
                  }}>
                    Entrar
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: "13px", color: "#5a4e32", marginBottom: "36px" }}>
                  Seleccioná los ganadores reales para revelar el ranking.
                </div>
                {CATEGORIES.map(cat => (
                  <div key={cat.id} style={{ marginBottom: "36px" }}>
                    <div style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: "16px", color: "#c9a227", marginBottom: "12px"
                    }}>
                      {cat.label}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      {cat.nominees.map(n => {
                        const selected = winnerDraft[cat.id] === n.id;
                        return (
                          <button key={n.id} onClick={() => setWinnerDraft(d => ({ ...d, [cat.id]: n.id }))} style={{
                            padding: "12px 16px",
                            background: selected ? "rgba(201,162,39,0.08)" : "rgba(255,255,255,0.02)",
                            border: `1px solid ${selected ? "rgba(201,162,39,0.35)" : "rgba(255,255,255,0.04)"}`,
                            color: selected ? "#e8c84a" : "#5a4e32",
                            fontSize: "13px", fontFamily: "'DM Sans', sans-serif",
                            cursor: "pointer", textAlign: "left",
                            display: "flex", justifyContent: "space-between",
                            transition: "all 0.12s"
                          }}>
                            {n.name}
                            {selected && <span style={{ color: "#c9a227", fontSize: "10px" }}>◆</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <button
                  onClick={handleSaveWinners}
                  disabled={loading}
                  style={{
                    width: "100%", padding: "18px",
                    background: "linear-gradient(135deg, #c9a227, #a07818)",
                    border: "none", color: "#0c0c0e",
                    fontWeight: 700, fontSize: "12px",
                    letterSpacing: "2.5px", textTransform: "uppercase",
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
                  }}
                >
                  {loading ? "Publicando..." : "Publicar ganadores"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
