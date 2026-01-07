(() => {
  const setupScreen = document.querySelector('[data-screen="setup"]');
  const timerScreen = document.querySelector('[data-screen="timer"]');
  const timerContent = document.querySelector('.timer-content');

  const taskInput = document.querySelector('#task-name');
  const hoursInput = document.querySelector('#hours');
  const minutesInput = document.querySelector('#minutes');
  const secondsInput = document.querySelector('#seconds');
  const messageEl = document.querySelector('.setup-message');

  const startButton = document.querySelector('[data-action="start"]');
  const cancelTimerButton = document.querySelector('[data-action="cancel-timer"]');

  const remainingMinutesEl = document.querySelector('[data-remaining-minutes]');
  const remainingSecondsEl = document.querySelector('[data-remaining-seconds]');
  const elapsedMinutesEl = document.querySelector('[data-elapsed-minutes]');
  const elapsedSecondsEl = document.querySelector('[data-elapsed-seconds]');
  const taskNameEl = document.querySelector('[data-task-name]');
  const durationShortEl = document.querySelector('[data-duration-short]');

  const progressSlice = document.querySelector('#progress-slice');
  const diameterLine = document.querySelector('.diameter-line');

  let timerId = null;
  let startMs = 0;
  let durationMs = 0;
  let mode = 'remaining';
  const radius = (parseFloat(diameterLine.getAttribute('y2')) -
    parseFloat(diameterLine.getAttribute('y1'))) /
    2;
  const center = {
    x: parseFloat(diameterLine.getAttribute('x1')),
    y:
      (parseFloat(diameterLine.getAttribute('y1')) +
        parseFloat(diameterLine.getAttribute('y2'))) /
      2,
  };
  const arcStart = { x: center.x, y: center.y - radius };

  const defaultValues = {
    task: '',
    hours: 0,
    minutes: 31,
    seconds: 0,
  };

  const {
    normalizeParts,
    durationMsFromParts,
    getRemainingParts,
    getElapsedParts,
    getProgressFraction,
    formatShortDuration,
  } = window.TimerCore;

  const setMessage = (text) => {
    messageEl.textContent = text;
  };

  const clearMessage = () => {
    setMessage('');
  };

  const normalizeInputs = () => {
    const { hours, minutes, seconds } = normalizeParts({
      hours: hoursInput.value,
      minutes: minutesInput.value,
      seconds: secondsInput.value,
    });

    hoursInput.value = hours;
    minutesInput.value = minutes;
    secondsInput.value = seconds;

    return { hours, minutes, seconds };
  };

  const getDurationMs = () => {
    const { hours, minutes, seconds } = normalizeInputs();
    return durationMsFromParts({ hours, minutes, seconds });
  };

  const updateProgress = (elapsed) => {
    const fraction = getProgressFraction(durationMs, elapsed, mode);
    if (fraction <= 0) {
      progressSlice.setAttribute('d', '');
      return;
    }

    const angle = (-90 + 180 * fraction) * (Math.PI / 180);
    const arcEnd = {
      x: center.x + radius * Math.cos(angle),
      y: center.y + radius * Math.sin(angle),
    };
    const path = [
      `M ${center.x} ${center.y}`,
      `L ${arcStart.x} ${arcStart.y}`,
      `A ${radius} ${radius} 0 0 1 ${arcEnd.x} ${arcEnd.y}`,
      `L ${center.x} ${center.y}`,
      'Z',
    ].join(' ');

    progressSlice.setAttribute('d', path);
  };

  const updateTimeDisplay = (elapsed) => {
    const { minutes: remainingMinutes, seconds: remainingSeconds, remainingMs } =
      getRemainingParts(durationMs, elapsed);
    const { minutes: elapsedMinutes, seconds: elapsedSeconds } = getElapsedParts(elapsed);

    remainingMinutesEl.textContent = remainingMinutes;
    remainingSecondsEl.textContent = String(remainingSeconds).padStart(2, '0');

    elapsedMinutesEl.textContent = String(elapsedMinutes);
    elapsedSecondsEl.textContent = String(elapsedSeconds).padStart(2, '0');

    updateProgress(elapsed);
    return remainingMs;
  };

  const tick = () => {
    const now = Date.now();
    const elapsed = now - startMs;
    const remainingMs = updateTimeDisplay(elapsed);

    if (remainingMs <= 0) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const setMode = (nextMode) => {
    mode = nextMode;
    timerContent.dataset.mode = mode;
    const now = Date.now();
    const elapsed = startMs ? now - startMs : 0;
    updateProgress(elapsed);
  };

  const toggleMode = () => {
    setMode(mode === 'remaining' ? 'elapsed' : 'remaining');
  };

  const showScreen = (screen) => {
    setupScreen.hidden = screen !== 'setup';
    timerScreen.hidden = screen !== 'timer';
  };

  const resetSetup = () => {
    taskInput.value = defaultValues.task;
    hoursInput.value = defaultValues.hours;
    minutesInput.value = defaultValues.minutes;
    secondsInput.value = defaultValues.seconds;
    setMessage('');
  };

  const startTimer = () => {
    durationMs = getDurationMs();

    if (durationMs <= 0) {
      setMessage('Set a duration above 0 seconds.');
      return;
    }

    const taskName = taskInput.value.trim() || 'Task';
    taskNameEl.textContent = taskName;
    durationShortEl.textContent = formatShortDuration(durationMs);

    setMode('remaining');
    showScreen('timer');

    startMs = Date.now();
    updateTimeDisplay(0);

    if (timerId) {
      clearInterval(timerId);
    }

    timerId = setInterval(tick, 250);
  };

  const cancelTimer = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }

    startMs = 0;
    durationMs = 0;
    showScreen('setup');
  };

  const handleSetupInput = () => {
    normalizeInputs();
    setMessage('');
  };

  startButton.addEventListener('click', startTimer);
  cancelTimerButton.addEventListener('click', (event) => {
    event.stopPropagation();
    cancelTimer();
  });

  hoursInput.addEventListener('change', handleSetupInput);
  minutesInput.addEventListener('change', handleSetupInput);
  secondsInput.addEventListener('change', handleSetupInput);
  hoursInput.addEventListener('input', clearMessage);
  minutesInput.addEventListener('input', clearMessage);
  secondsInput.addEventListener('input', clearMessage);
  taskInput.addEventListener('input', clearMessage);

  timerScreen.addEventListener('click', toggleMode);

  resetSetup();
  showScreen('setup');

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js');
    });
  }
})();
