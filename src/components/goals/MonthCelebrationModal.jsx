import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";

// A whole month of the plan finished on the goal page (ported from the Goals
// app's MonthCelebrationModal, same pictures): the month's picture,
// then the steps finished that month two at a time, then "Keep going!". Closes
// itself after about 24 seconds; the X skips it. It opens on its own, so the
// goal page shows it only on its popup turn (usePopupTurn). On a night season
// the closing button is dark glass instead of white.

// The GIFs live in Base44's own file storage (Dec 18 2026; before that a free
// Supabase project, which gets paused). Each is a byte-for-byte copy. They are
// read from the plain "files" address on purpose: the "images" address answered
// "image is invalid" for five of these big GIFs until something else had
// fetched them first.
const BASE = "https://media.base44.com/files/public/68dd79726fce6eca73056b9b";

// The same pictures as small silent videos (Anna, Dec 18 2026: "And yes to
// looping I guess"). Each GIF is 26 to 42 MB, a lot for a phone to pull down
// for a 24-second celebration; its video is 2 to 3 MB. Each video was made from
// its GIF frame for frame: same size, same 23.5 seconds, 20 pictures a second
// (every pause inside the GIFs is a multiple of that), no sound.
const CLIPS = "https://media.base44.com/videos/public/68dd79726fce6eca73056b9b";

const MONTH_CONFIG = {
  1: { clip: CLIPS + "/01a87f32cda486d0abfa3afff2e4e299_goal-month-01.mp4", gif: BASE + "/764f69efe27f14683ebe6587730e559f_goal-month-01.gif", textColor: "#ffffff", textTop: "78%" },
  2: { clip: CLIPS + "/31c5133b2716d24ecdb7bcda394f986d_goal-month-02.mp4", gif: BASE + "/08d7aa91039f58a36c87c38978a8bde4_goal-month-02.gif", textColor: "#12027b", textTop: "79%" },
  3: { clip: CLIPS + "/198170ee1abd3a609dcce1fac49da61b_goal-month-03.mp4", gif: BASE + "/b4660a5ea22d98d6ff9ce97107144928_goal-month-03.gif", textColor: "#000000", textTop: "76%" },
  4: { clip: CLIPS + "/33679b64fb5985446ad4fce22b07f447_goal-month-04.mp4", gif: BASE + "/56a9a16ddb089edccd88e03712613ac3_goal-month-04.gif", textColor: "#ffffff", textTop: "78%" },
  5: { clip: CLIPS + "/15884c836ba39d7f1819b81d66e43bac_goal-month-05.mp4", gif: BASE + "/9d014ec3d197d0c2fd910910e232122d_goal-month-05.gif", textColor: "#ffffff", textTop: "79%" },
  6: { clip: CLIPS + "/72a67cb161b74cd0d340159bcdba1362_goal-month-06.mp4", gif: BASE + "/4ea4a2b1bd31f676df87f3b9353cef29_goal-month-06.gif", textColor: "#ff8200", textTop: "79%" },
  7: { clip: CLIPS + "/3c3c6a8b2be07c74e8468677bac02cfa_goal-month-07.mp4", gif: BASE + "/6333904bebc5d5ae4e5bf4f378b1a33d_goal-month-07.gif", textColor: "#ffffff", textTop: "80%" },
  8: { clip: CLIPS + "/b579297ec9ef937cd3c2ac15d6f7757e_goal-month-08.mp4", gif: BASE + "/89ce19f2936675398750c5d9efaef5bb_goal-month-08.gif", textColor: "#12027b", textTop: "79%" },
  9: { clip: CLIPS + "/620f83c744daa227c9ac312bae257d51_goal-month-09.mp4", gif: BASE + "/90bee31fa01d31c807644311195b43ae_goal-month-09.gif", textColor: "#ffffff", textTop: "77%" },
  10: { clip: CLIPS + "/ee35befa739ba77da8e71d3a6ee958cf_goal-month-10.mp4", gif: BASE + "/00f43d2eb8e85a4cf8fd247b5530bab1_goal-month-10.gif", textColor: "#000000", textTop: "79%" },
  11: { clip: CLIPS + "/358dc7174d7bbc6ad56dd94a643da297_goal-month-11.mp4", gif: BASE + "/4b49948d152ee7501d44fc5f365e8371_goal-month-11.gif", textColor: "#ff8200", textTop: "79%" },
  12: { clip: CLIPS + "/9cefa387ce75ff6b245112b90657ec26_goal-month-12.mp4", gif: BASE + "/726bddffa1c72442c9823d2fc69d1d80_goal-month-12.gif", textColor: "#ffffff", textTop: "79%" },
};

const NIGHT = new Set(["halloween", "christmas", "newyears", "fourthjuly"]);

function buildBatches(steps, monthNumber) {
  const titles = (steps || []).map((s) => s.title).filter(Boolean);
  const batches = [[`You crushed Month ${monthNumber}! 🎉`]];
  for (let i = 0; i < titles.length && batches.length < 5; i += 2) batches.push(titles.slice(i, i + 2));
  return batches;
}

// The month's picture: the video, with the GIF it was made from kept as the
// way back. The GIF is shown, exactly as before, when this phone can't read
// the video or won't start one on its own (an iPhone in Low Power Mode can
// refuse). The video is silent, loops like the GIF did, plays in place, and
// shows nothing until its first picture is in (an Android phone would
// otherwise draw its own grey play button there first).
const NO_POSTER = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const PICTURE_STYLE = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" };

function MonthPicture({ config, monthNumber }) {
  const ref = useRef(null);
  const [showGif, setShowGif] = useState(!config.clip);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    let closed = false;
    v.muted = true;
    const started = v.play();
    if (started && started.catch) {
      started.catch((err) => {
        // Refused or unreadable: the GIF. (A play cut short because the
        // celebration closed is neither, and needs nothing.)
        if (!closed && (err?.name === "NotAllowedError" || err?.name === "NotSupportedError")) setShowGif(true);
      });
    }
    return () => { closed = true; };
  }, []);

  if (showGif) {
    return <img src={config.gif} alt={`Month ${monthNumber} celebration`} style={PICTURE_STYLE} />;
  }
  return (
    <video
      ref={ref}
      src={config.clip}
      poster={NO_POSTER}
      muted
      loop
      autoPlay
      playsInline
      disablePictureInPicture
      preload="auto"
      aria-label={`Month ${monthNumber} celebration`}
      onError={() => setShowGif(true)}
      style={PICTURE_STYLE}
    />
  );
}

export default function MonthCelebrationModal({ monthNumber, completedSteps, onClose, specialMode }) {
  const [phase, setPhase] = useState("intro"); // intro | text | done
  const [batchIndex, setBatchIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const config = MONTH_CONFIG[monthNumber] || MONTH_CONFIG[((Number(monthNumber) - 1) % 12) + 1] || MONTH_CONFIG[1];
  const batches = buildBatches(completedSteps, monthNumber);
  const night = NIGHT.has(specialMode);

  useEffect(() => {
    const t = setTimeout(() => setPhase("text"), 4500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const autoClose = setTimeout(() => onClose(), 23500);
    return () => clearTimeout(autoClose);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "text") return undefined;
    setVisible(true);
    const fadeOut = setTimeout(() => setVisible(false), 3500);
    const next = setTimeout(() => {
      if (batchIndex < batches.length - 1) setBatchIndex((b) => b + 1);
      else { setPhase("done"); setVisible(false); }
    }, 4000);
    return () => { clearTimeout(fadeOut); clearTimeout(next); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, batchIndex]);

  if (!monthNumber) return null;

  return (
    <div role="dialog" data-state="open" aria-label={`Month ${monthNumber} done`} style={{ position: "fixed", inset: 0, zIndex: 9999 }}>
      <MonthPicture key={monthNumber} config={config} monthNumber={monthNumber} />
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          position: "absolute", top: 14, right: 14, zIndex: 10001,
          background: "rgba(0,0,0,0.35)", border: "none", borderRadius: "50%",
          width: 30, height: 30, cursor: "pointer", display: "flex",
          alignItems: "center", justifyContent: "center", color: "white",
        }}
      >
        <X size={14} />
      </button>
      {(phase === "text" || phase === "done") && (
        <div style={{
          position: "absolute", top: config.textTop, left: 0, right: 0, bottom: "3%", zIndex: 10000,
          background: "rgba(0,0,0,0.45)", display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "0 24px", borderRadius: "0 0 8px 8px",
        }}>
          {phase === "text" && (
            <div style={{ textAlign: "center", opacity: visible ? 1 : 0, transition: "opacity 0.5s ease" }}>
              {batches[batchIndex]?.map((line, i) => (
                <p key={i} style={{
                  color: config.textColor,
                  fontSize: batchIndex === 0 ? "1.3rem" : "1.05rem",
                  fontWeight: batchIndex === 0 ? "800" : "600",
                  margin: "3px 0",
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                  lineHeight: 1.3,
                }}>{line}</p>
              ))}
            </div>
          )}
          {phase === "done" && (
            <button
              onClick={onClose}
              style={night ? {
                background: "rgba(0,0,0,0.7)", color: "#fff", border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: "999px", padding: "13px 36px", fontSize: "1rem", fontWeight: "700", cursor: "pointer",
              } : {
                background: "white", color: "#111", border: "none", borderRadius: "999px",
                padding: "13px 36px", fontSize: "1rem", fontWeight: "700", cursor: "pointer",
                boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
              }}
            >
              Keep going! 🎉
            </button>
          )}
        </div>
      )}
    </div>
  );
}
