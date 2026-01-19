"use client";

import { useEffect, useMemo, useState } from "react";

export default function TypingLine() {
  const lines = useMemo(
    () => [
      "Always on the lookout for the beauty around us 🌏",
      "हमेशा हमारे आसपास की खूबसूरती को ढूंढते रहते हैं 🌏",
      "ನಮ್ಮ ಸುತ್ತಲಿನ ಸೌಂದರ್ಯವನ್ನು ಯಾವಾಗಲೂ ಹುಡುಕುತ್ತೇವೆ 🌏",
      "எங்கள் சுற்றியுள்ள அழகை எப்போதும் தேடுகிறோம் 🌏",
      "మన చుట్టూ ఉన్న అందాన్ని ఎప్పుడూ గమనిస్తుంటాం 🌏",
      "നമ്മുടെ ചുറ്റുമുള്ള സൗന്ദര്യം എപ്പോഴും അന്വേഷിക്കുന്നു 🌏",
      "आपल्या आजूबाजूच्या सौंदर्याचा नेहमी शोध घेतो 🌏",
      "আমাদের চারপাশের সৌন্দর্য সবসময় খুঁজে দেখি 🌏",
      "આસપાસની સુંદરતા હંમેશા શોધતા રહીએ છીએ 🌏",
    ],
    []
  );

  const [lineIndex, setLineIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = lines[lineIndex];

    const speed = deleting ? 22 : 35;
    const pauseEnd = 1200;
    const pauseStart = 350;

    const timer = setTimeout(() => {
      if (!deleting) {
        // typing
        const next = current.slice(0, typed.length + 1);
        setTyped(next);

        if (next === current) {
          setTimeout(() => setDeleting(true), pauseEnd);
        }
      } else {
        // deleting
        const next = current.slice(0, typed.length - 1);
        setTyped(next);

        if (next.length === 0) {
          setDeleting(false);
          setLineIndex((i) => (i + 1) % lines.length);
          setTimeout(() => {}, pauseStart);
        }
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [typed, deleting, lineIndex, lines]);

  return (
    <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
      <span className="inline-block h-2 w-2 rounded-full bg-foreground" />
      <p className="min-h-[20px]">
        <span className="font-medium text-foreground">{typed}</span>
        <span className="ml-1 inline-block w-[8px] animate-pulse">|</span>
      </p>
    </div>
  );
}
