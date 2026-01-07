(() => {
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const normalizeParts = ({ hours = 0, minutes = 0, seconds = 0 }) => {
    const safeHours = clamp(parseInt(hours, 10) || 0, 0, 99);
    const safeMinutes = clamp(parseInt(minutes, 10) || 0, 0, 59);
    const safeSeconds = clamp(parseInt(seconds, 10) || 0, 0, 59);

    return { hours: safeHours, minutes: safeMinutes, seconds: safeSeconds };
  };

  const durationMsFromParts = (parts) => {
    const { hours, minutes, seconds } = normalizeParts(parts);
    return (hours * 3600 + minutes * 60 + seconds) * 1000;
  };

  const getRemainingParts = (durationMs, elapsedMs) => {
    const remainingMs = Math.max(0, durationMs - elapsedMs);
    const remainingSecondsTotal = Math.max(0, Math.ceil(remainingMs / 1000));
    const minutes = Math.floor(remainingSecondsTotal / 60);
    const seconds = remainingSecondsTotal % 60;

    return { minutes, seconds, remainingMs };
  };

  const getElapsedParts = (elapsedMs) => {
    const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return { minutes, seconds, elapsedMs };
  };

  const getProgressFraction = (durationMs, elapsedMs, mode) => {
    if (durationMs <= 0) {
      return 0;
    }

    const clampedElapsed = clamp(elapsedMs, 0, durationMs);
    if (mode === 'elapsed') {
      return clampedElapsed / durationMs;
    }

    return (durationMs - clampedElapsed) / durationMs;
  };

  const formatShortDuration = (ms) => {
    const totalSeconds = Math.round(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    if (minutes > 0) {
      return `${minutes}m`;
    }
    return `${seconds}s`;
  };

  const api = {
    clamp,
    normalizeParts,
    durationMsFromParts,
    getRemainingParts,
    getElapsedParts,
    getProgressFraction,
    formatShortDuration,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  if (typeof window !== 'undefined') {
    window.TimerCore = api;
  }
})();
