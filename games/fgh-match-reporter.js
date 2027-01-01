// games/fgh-match-reporter.js

export function createMatchId(gameKey = "game") {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${gameKey}_${Date.now()}_${rand}`;
}

export function reportVerifiedGameWin({
  gameKey,
  matchId,
  winnerName,
  loserNames = [],
  roomCode = "",
  fbMod = null,
  useRoomSync = false
}) {
  const cleanGameKey = String(gameKey || "").trim();
  const cleanMatchId = String(matchId || "").trim();
  const cleanWinner = String(winnerName || "").replace(/\s+/g, " ").trim().slice(0, 24);
  const cleanLosers = Array.isArray(loserNames)
    ? Array.from(
        new Set(
          loserNames
            .map(n => String(n || "").replace(/\s+/g, " ").trim().slice(0, 24))
            .filter(n => n && n.toLowerCase() !== cleanWinner.toLowerCase())
        )
      )
    : [];

  // Require a valid matchId, a gameKey, a winner, and at least one real opponent
  if (!cleanGameKey || !cleanMatchId || !cleanWinner || cleanLosers.length === 0) {
    return false;
  }

  const dedupeKey = `fgh_match_reported_${cleanMatchId}`;
  try {
    if (localStorage.getItem(dedupeKey)) {
      return false;
    }
    localStorage.setItem(dedupeKey, "1");
  } catch (_) {}

  const payload = {
    matchId: cleanMatchId,
    gameKey: cleanGameKey,
    winner: cleanWinner,
    losers: cleanLosers,
    roomCode: String(roomCode || "").trim().toUpperCase(),
    ts: Date.now()
  };

  // 1. LocalStorage event channel for hub tabs on the same origin
  try {
    localStorage.setItem(`fgh_verified_match_${cleanMatchId}`, JSON.stringify(payload));
  } catch (_) {}

  // 2. postMessage bridge if opened from or embedded inside the hub
  try {
    if (window.opener && typeof window.opener.postMessage === "function") {
      window.opener.postMessage({ type: "FGH_VERIFIED_MATCH", payload }, "*");
    }
  } catch (_) {}
  try {
    if (window.parent && window.parent !== window && typeof window.parent.postMessage === "function") {
      window.parent.postMessage({ type: "FGH_VERIFIED_MATCH", payload }, "*");
    }
  } catch (_) {}

  // 3. Firebase room sync so all devices in the room see the verified result
  const cleanRoom = payload.roomCode;
  if (
    useRoomSync &&
    cleanRoom &&
    fbMod &&
    fbMod.isFirebaseConfigured &&
    fbMod.db &&
    typeof fbMod.ref === "function"
  ) {
    const matchRef = fbMod.ref(fbMod.db, `rooms/${cleanRoom}/verifiedMatches/${cleanMatchId}`);
    if (typeof fbMod.runTransaction === "function") {
      fbMod.runTransaction(matchRef, current => (current ? undefined : payload)).catch(() => {});
    } else if (typeof fbMod.set === "function") {
      fbMod.set(matchRef, payload).catch(() => {});
    }
  }

  return true;
}
