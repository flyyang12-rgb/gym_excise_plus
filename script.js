const STORAGE_KEY = "fitness_helper_progress_v2";
const TRAINING_NOTES_KEY = "fitness_helper_training_notes_v1";
const AI_REQUEST_TIMEOUT_MS = 10000;
const APP_VERSION = "2026.12.03.4";
const MODAL_EXIT_DURATION_MS = 180;
const DEFAULT_TRAIN_DAYS_PER_WEEK = 4;
const modalCloseTimers = new WeakMap();
const modalPreviousFocus = new WeakMap();
const AI_COACH_API = (() => {
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    return "https://gym-excise-plus.vercel.app/api/ai-coach";
  }
  if (location.hostname === "flyyang12-rgb.github.io") {
    return "https://gym-excise-plus.vercel.app/api/ai-coach";
  }
  return "/api/ai-coach";
})();

const defaultState = {
  heightCm: 185,
  weightKg: 70,
  workStartTime: "08:30",
  workEndTime: "17:30",
  goal: "muscleGain",
  trainDaysPerWeek: DEFAULT_TRAIN_DAYS_PER_WEEK,
};

const {
  goalConfig,
  equipmentLibrary,
  tutorialLinks,
  planTemplates,
  fatLossPlanTemplates,
  fatLossWorkouts,
  workoutLibrary,
} = (() => {
  if (!globalThis.TrainingPlan) {
    throw new Error("plan-data.js 必须在 script.js 之前加载");
  }
  return globalThis.TrainingPlan;
})();

let state = { ...defaultState };
let progressStore = loadProgressStore();
let trainingNotes = loadTrainingNotes();
let activeDayId = "";
let activeExerciseIndex = 0;
let stepMotion = "forward";
let activeGuideTab = "steps";
let restTimerId = null;
let restState = null;
let exerciseTimerState = null;
let exerciseTimerId = null;
let exerciseTimerSoundEnabled = false;
let exerciseTimerAudioContext = null;
let exerciseTimerSoundMessage = "";
const EXERCISE_MEDIA_ENABLED = [
  "localhost",
  "127.0.0.1",
  "flyyang12-rgb.github.io",
].includes(window.location.hostname);
let activeModule = "training";
let returnScrollY = null;
let stretchWorkout = null;
let stretchSlideIndex = 0;
let stretchSlideCount = 0;
const guideCarousels = new Map();
const stretchPromptedWorkouts = new Set();

const elements = {
  heightCm: document.querySelector("#heightCm"),
  weightKg: document.querySelector("#weightKg"),
  workStartTime: document.querySelector("#workStartTime"),
  workEndTime: document.querySelector("#workEndTime"),
  goal: document.querySelector("#goal"),
  goalTabs: document.querySelector("#goalTabs"),
  weeklyPlan: document.querySelector("#weeklyPlan"),
  frequencyTabs: document.querySelector("#frequencyTabs"),
  resetButton: document.querySelector("#resetButton"),
  heroFrequency: document.querySelector("#heroFrequency"),
  heroDuration: document.querySelector("#heroDuration"),
  heroWorkoutTitle: document.querySelector("#heroWorkoutTitle"),
  heroWorkoutDuration: document.querySelector("#heroWorkoutDuration"),
  heroGoalLabel: document.querySelector("#heroGoalLabel"),
  bmiValue: document.querySelector("#bmiValue"),
  bmiLabel: document.querySelector("#bmiLabel"),
  recommendedStart: document.querySelector("#recommendedStart"),
  recommendedDuration: document.querySelector("#recommendedDuration"),
  goalSummary: document.querySelector("#goalSummary"),
  overviewHint: document.querySelector("#overviewHint"),
  calendarFrequency: document.querySelector("#calendarFrequency"),
  calendarStrip: document.querySelector("#calendarStrip"),
  calendarWorkStart: document.querySelector("#calendarWorkStart"),
  calendarWorkEnd: document.querySelector("#calendarWorkEnd"),
  calendarStartWindow: document.querySelector("#calendarStartWindow"),
  tonightTitle: document.querySelector("#tonightTitle"),
  tonightMeta: document.querySelector("#tonightMeta"),
  exerciseList: document.querySelector("#exerciseList"),
  checkinButton: document.querySelector("#checkinButton"),
  todayProgress: document.querySelector("#todayProgress"),
  equipmentGrid: document.querySelector("#equipmentGrid"),
  equipmentNavigation: document.querySelector("#equipmentNavigation"),
  versionBadge: document.querySelector("#versionBadge"),
  stretchOpenButton: document.querySelector("#stretchOpenButton"),
  stretchModal: document.querySelector("#stretchModal"),
  stretchModalBackdrop: document.querySelector("#stretchModalBackdrop"),
  stretchModalClose: document.querySelector("#stretchModalClose"),
  stretchModalDone: document.querySelector("#stretchModalDone"),
  stretchPrevious: document.querySelector("#stretchPrevious"),
  stretchNext: document.querySelector("#stretchNext"),
  stretchNavigation: document.querySelector("#stretchNavigation"),
  stretchDots: document.querySelector("#stretchDots"),
  stretchPosition: document.querySelector("#stretchPosition"),
  stretchContext: document.querySelector("#stretchContext"),
  stretchTitle: document.querySelector("#stretchTitle"),
  stretchSummary: document.querySelector("#stretchSummary"),
  stretchSafety: document.querySelector("#stretchSafety"),
  stretchList: document.querySelector("#stretchList"),
  stretchPageContext: document.querySelector("#stretchPageContext"),
  stretchPageSummary: document.querySelector("#stretchPageSummary"),
  stretchPageSafety: document.querySelector("#stretchPageSafety"),
  stretchPageList: document.querySelector("#stretchPageList"),
  warmupList: document.querySelector("#warmupList"),
  warmupSection: document.querySelector("#warmupSection"),
  warmupSummary: document.querySelector("#warmupSummary"),
  warmupNavigation: document.querySelector("#warmupNavigation"),
  stretchPageNavigation: document.querySelector("#stretchPageNavigation"),
  stretchDayDivider: document.querySelector("#stretchDayDivider"),
  postWorkoutStretchHead: document.querySelector("#postWorkoutStretchHead"),
  stretchChangeDay: document.querySelector("#stretchChangeDay"),
  appModules: document.querySelectorAll("[data-module]"),
  moduleButtons: document.querySelectorAll("[data-module-target]"),
  backToWorkoutButton: document.querySelector("#backToWorkoutButton"),
  backToTopButton: document.querySelector("#backToTopButton"),
  bmiOpenButton: document.querySelector("#bmiOpenButton"),
  aiObserveButton: document.querySelector("#aiObserveButton"),
  bmiModal: document.querySelector("#bmiModal"),
  bmiModalBackdrop: document.querySelector("#bmiModalBackdrop"),
  bmiModalClose: document.querySelector("#bmiModalClose"),
  bmiModalApply: document.querySelector("#bmiModalApply"),
  bmiHeightInput: document.querySelector("#bmiHeightInput"),
  bmiWeightInput: document.querySelector("#bmiWeightInput"),
  bmiModalValue: document.querySelector("#bmiModalValue"),
  bmiModalLabel: document.querySelector("#bmiModalLabel"),
  aiModal: document.querySelector("#aiModal"),
  aiModalBackdrop: document.querySelector("#aiModalBackdrop"),
  aiModalClose: document.querySelector("#aiModalClose"),
  aiContextCard: document.querySelector("#aiContextCard"),
  aiChatLog: document.querySelector("#aiChatLog"),
  aiQuestionForm: document.querySelector("#aiQuestionForm"),
  aiQuestionInput: document.querySelector("#aiQuestionInput"),
  aiAskButton: document.querySelector("#aiAskButton"),
  aiQuickPrompts: document.querySelector(".ai-quick-prompts"),
  tutorialSheet: document.querySelector("#tutorialSheet"),
  tutorialSheetBackdrop: document.querySelector("#tutorialSheetBackdrop"),
  tutorialSheetPanel: document.querySelector(".tutorial-sheet-panel"),
  tutorialSheetHandle: document.querySelector("#tutorialSheetHandle"),
  tutorialSheetClose: document.querySelector("#tutorialSheetClose"),
  tutorialSheetContinue: document.querySelector("#tutorialSheetContinue"),
  tutorialSheetTitle: document.querySelector("#tutorialSheetTitle"),
  tutorialSheetSummary: document.querySelector("#tutorialSheetSummary"),
  tutorialSheetCue: document.querySelector("#tutorialSheetCue"),
  tutorialSheetSteps: document.querySelector("#tutorialSheetSteps"),
  tutorialSheetMistakes: document.querySelector("#tutorialSheetMistakes"),
  tutorialSheetFigure: document.querySelector("#tutorialSheetFigure"),
  tutorialSheetImage: document.querySelector("#tutorialSheetImage"),
  tutorialSheetMediaCredit: document.querySelector("#tutorialSheetMediaCredit"),
  tutorialSheetMediaKind: document.querySelector("#tutorialSheetMediaKind"),
  tutorialSheetMediaFallback: document.querySelector("#tutorialSheetMediaFallback"),
  tutorialSheetExternal: document.querySelector("#tutorialSheetExternal"),
  noteAddButton: document.querySelector("#noteAddButton"),
  noteForm: document.querySelector("#noteForm"),
  noteInput: document.querySelector("#noteInput"),
  noteCancelButton: document.querySelector("#noteCancelButton"),
  noteList: document.querySelector("#noteList"),
};

function todayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const date = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${date}`;
}

function loadProgressStore() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveProgressStore() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progressStore));
}

function loadTrainingNotes() {
  try {
    return JSON.parse(localStorage.getItem(TRAINING_NOTES_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTrainingNotes() {
  localStorage.setItem(TRAINING_NOTES_KEY, JSON.stringify(trainingNotes));
}

function getBmiInfo(heightCm, weightKg) {
  if (!heightCm || !weightKg) {
    return { bmi: "--", label: "请补全身高和体重", status: "信息不足" };
  }

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  let label = "正常范围";
  let status = "标准体重";

  if (bmi < 18.5) {
    label = "偏轻";
    status = "标准偏轻";
  } else if (bmi >= 24 && bmi < 28) {
    label = "超重";
    status = "体重偏高";
  } else if (bmi >= 28) {
    label = "肥胖";
    status = "建议先控脂";
  }

  return { bmi: bmi.toFixed(1), label, status };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getGoalSummary(goal) {
  if (goal === "muscleGain") {
    return "先稳住频率，再逐步加重量";
  }
  return "每天两个不同的简单动作 → 跑步机 / 单车定时有氧";
}

function getOverviewHint(goal, bmiInfo) {
  if (bmiInfo.label === "偏轻" && goal === "muscleGain") {
    return "你现在更适合走稳一点的增肌路线：先把一周节奏固定，再把吃饭和睡眠跟上。";
  }
  if (goal === "fatLoss") {
    return "每天两个不同的简单动作，徒手或用轻配重，不练到疲劳；最后以跑步或单车有氧为主。跑不动就快走，按能坚持的时间完成。";
  }
  return "你现在更适合先把训练节奏固定下来，再慢慢加重量和动作熟练度。";
}

function getStartWindow(workEndTime) {
  if (!workEndTime) return "18:30-20:00";
  const [hour, minute] = workEndTime.split(":").map(Number);
  const startMinutes = hour * 60 + minute + 60;
  const endMinutes = startMinutes + 90;
  const pad = (value) => String(value).padStart(2, "0");
  const start = `${pad(Math.floor(startMinutes / 60) % 24)}:${pad(startMinutes % 60)}`;
  const end = `${pad(Math.floor(endMinutes / 60) % 24)}:${pad(endMinutes % 60)}`;
  return `${start}-${end}`;
}

function cloneWorkout(key, goal) {
  if (goal === "fatLoss") {
    const workout = JSON.parse(JSON.stringify(fatLossWorkouts[key]));
    workout.goal = goal;
    return workout;
  }

  return JSON.parse(JSON.stringify(workoutLibrary[key]));
}

function getPlanByFrequency(frequency, goal) {
  const sourceTemplates = goal === "fatLoss" ? fatLossPlanTemplates : planTemplates;
  return sourceTemplates[frequency].map((item, index) => {
    const workout = cloneWorkout(item.key, goal);
    return {
      id: `${item.day}-${item.key}-${index}`,
      day: item.day,
      type: item.type,
      key: item.key,
      ...workout,
    };
  });
}

function getCurrentPlan() {
  return getPlanByFrequency(state.trainDaysPerWeek, state.goal);
}

function getWeekdayIndex(dayLabel) {
  const weekdayMap = {
    "周日": 0,
    "周一": 1,
    "周二": 2,
    "周三": 3,
    "周四": 4,
    "周五": 5,
    "周六": 6,
  };

  return weekdayMap[dayLabel] ?? 0;
}

function getNearestPlanId(plan) {
  if (!plan.length) return "";

  const today = new Date().getDay();
  let nearestItem = plan[0];
  let nearestGap = 7;

  plan.forEach((item) => {
    const gap = (getWeekdayIndex(item.day) - today + 7) % 7;
    if (gap < nearestGap) {
      nearestGap = gap;
      nearestItem = item;
    }
  });

  return nearestItem?.id || "";
}

function getActiveWorkout() {
  const plan = getCurrentPlan();
  return plan.find((item) => item.id === activeDayId) || plan.find((item) => item.id === getNearestPlanId(plan)) || plan[0];
}

function resetExerciseStepper() {
  cancelRestTimer();
  cancelExerciseTimer();
  activeExerciseIndex = 0;
  stepMotion = "forward";
}

function cancelExerciseTimer() {
  if (exerciseTimerId !== null) window.clearInterval(exerciseTimerId);
  exerciseTimerId = null;
  exerciseTimerState = null;
}

function getExerciseTimerRemaining(exercise) {
  if (!exerciseTimerState) return exercise.durationSeconds;
  return exerciseTimerState.endAt === null
    ? exerciseTimerState.remaining
    : window.ExerciseGuides.getRemainingRestSeconds(exerciseTimerState.endAt);
}

function formatExerciseTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function getExerciseTimerStageInfo(exercise, remaining) {
  const segments = exercise.timerSegments || [];
  if (remaining <= 0) {
    return { index: segments.length, title: "本次有氧结束", label: "已结束", phase: "complete", remaining: 0 };
  }
  let elapsed = exercise.durationSeconds - Math.min(remaining, exercise.durationSeconds);
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    if (elapsed < segment.durationSeconds) {
      const phase = index === 0 ? "warmup" : index === segments.length - 1 ? "cooldown" : "cardio";
      const title = { warmup: "热身", cardio: "正式有氧", cooldown: "放松" }[phase];
      return { index, title, label: segment.label, phase, remaining: segment.durationSeconds - elapsed };
    }
    elapsed -= segment.durationSeconds;
  }
  return { index: 0, title: "有氧", label: "有氧", phase: "cardio", remaining };
}

function getExerciseTimerStage(exercise, remaining) {
  return getExerciseTimerStageInfo(exercise, remaining).label;
}

function updateExerciseTimerSoundDisplay() {
  const button = elements.exerciseList.querySelector("[data-exercise-timer-sound]");
  const note = elements.exerciseList.querySelector("[data-exercise-timer-sound-note]");
  if (button) {
    button.textContent = `声音提醒：${exerciseTimerSoundEnabled ? "开" : "关"}`;
    button.setAttribute("aria-pressed", String(exerciseTimerSoundEnabled));
  }
  const message = exerciseTimerSoundMessage || (exerciseTimerSoundEnabled
    ? "阶段切换和结束时短响；锁屏后提醒可能延迟。"
    : "开启时会试听，阶段切换和结束时提醒。");
  if (note && note.textContent !== message) note.textContent = message;
}

async function prepareExerciseTimerAudio() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      exerciseTimerSoundMessage = "当前浏览器不支持声音，仍可看阶段提示。";
      exerciseTimerSoundEnabled = false;
      updateExerciseTimerSoundDisplay();
      return false;
    }
    // 只在用户点击声音开关、开始或继续时创建 / 恢复，遵循浏览器播放规则。
    if (!exerciseTimerAudioContext || exerciseTimerAudioContext.state === "closed") {
      exerciseTimerAudioContext = new AudioContextClass();
    }
    if (exerciseTimerAudioContext.state !== "running") await exerciseTimerAudioContext.resume();
    if (exerciseTimerAudioContext.state !== "running") throw new Error("audio_not_running");
    return true;
  } catch {
    exerciseTimerSoundEnabled = false;
    exerciseTimerSoundMessage = "声音未开启，请再点一次。";
    updateExerciseTimerSoundDisplay();
    return false;
  }
}

function playExerciseTimerSound(finished = false) {
  if (!exerciseTimerSoundEnabled || exerciseTimerAudioContext?.state !== "running") return;
  try {
    const context = exerciseTimerAudioContext;
    const frequencies = finished ? [660, 880, 1046] : [660, 880];
    frequencies.forEach((frequency, index) => {
      const startAt = context.currentTime + index * 0.2;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, startAt);
      gain.gain.setValueAtTime(0, startAt);
      gain.gain.linearRampToValueAtTime(0.06, startAt + 0.015);
      gain.gain.linearRampToValueAtTime(0, startAt + 0.15);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.17);
    });
  } catch {
    exerciseTimerSoundEnabled = false;
    exerciseTimerSoundMessage = "声音暂不可用，仍可看阶段提示。";
    updateExerciseTimerSoundDisplay();
  }
}

async function toggleExerciseTimerSound() {
  exerciseTimerSoundEnabled = !exerciseTimerSoundEnabled;
  exerciseTimerSoundMessage = "";
  updateExerciseTimerSoundDisplay();
  if (exerciseTimerSoundEnabled && await prepareExerciseTimerAudio()) playExerciseTimerSound();
}

function updateExerciseTimerDisplay() {
  const exercise = getActiveWorkout()?.exercises[activeExerciseIndex];
  if (!exercise?.timerSegments) return;
  const remaining = getExerciseTimerRemaining(exercise);
  const stage = getExerciseTimerStageInfo(exercise, remaining);
  const wasRunning = exerciseTimerState?.endAt != null;
  if (wasRunning && exerciseTimerState.stageIndex !== stage.index) {
    exerciseTimerState.stageIndex = stage.index;
    // 后台恢复后只提示当前阶段一次，不补播错过的阶段。
    playExerciseTimerSound(remaining === 0);
  }
  if (exerciseTimerState && remaining === 0) {
    window.clearInterval(exerciseTimerId);
    exerciseTimerId = null;
    exerciseTimerState.remaining = 0;
    exerciseTimerState.endAt = null;
  }
  const running = exerciseTimerState?.endAt != null;
  const number = elements.exerciseList.querySelector("[data-exercise-seconds]");
  const button = elements.exerciseList.querySelector("[data-exercise-timer-toggle]");
  const status = elements.exerciseList.querySelector("[data-exercise-timer-status]");
  const timer = elements.exerciseList.querySelector("[data-exercise-timer]");
  const title = elements.exerciseList.querySelector("[data-exercise-timer-phase]");
  const stateBadge = elements.exerciseList.querySelector("[data-exercise-timer-state]");
  const detail = elements.exerciseList.querySelector("[data-exercise-stage-remaining]");
  if (number) number.textContent = formatExerciseTime(remaining);
  if (button) button.textContent = running ? "暂停" : remaining === 0 ? "重来" : exerciseTimerState ? "继续" : "开始";
  if (timer) timer.dataset.timerPhase = stage.phase;
  if (title) title.textContent = stage.title;
  if (stateBadge) stateBadge.textContent = remaining === 0 ? "已结束" : running ? "进行中" : exerciseTimerState ? "已暂停" : "未开始";
  if (detail) detail.textContent = remaining === 0
    ? "放慢速度，准备收尾；完成后勾选。"
    : `${stage.label} · 本阶段剩余 ${formatExerciseTime(stage.remaining)}`;
  elements.exerciseList.querySelectorAll("[data-exercise-stage]").forEach((item) => {
    const index = Number(item.dataset.exerciseStage);
    item.classList.toggle("is-active", index === stage.index);
    item.classList.toggle("is-done", index < stage.index);
    if (index === stage.index) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
  const statusText = remaining === 0
    ? "时间到，勾选完成"
    : `${running ? "正在" : exerciseTimerState ? "已暂停：" : "准备"}${stage.title} · ${stage.label}`;
  if (status && status.textContent !== statusText) status.textContent = statusText;
  updateExerciseTimerSoundDisplay();
}

function toggleExerciseTimer() {
  const exercise = getActiveWorkout()?.exercises[activeExerciseIndex];
  if (!exercise?.timerSegments) return;
  const wasRunning = exerciseTimerState?.endAt != null;
  updateExerciseTimerDisplay();
  const remaining = getExerciseTimerRemaining(exercise);
  // 若按钮点击前已到时，只更新结束提示，避免旧“暂停”点击意外重开。
  if (wasRunning && remaining === 0) return;
  if (exerciseTimerState?.endAt != null) {
    window.clearInterval(exerciseTimerId);
    exerciseTimerId = null;
    exerciseTimerState = { ...exerciseTimerState, remaining, endAt: null };
  } else {
    const restartRemaining = remaining || exercise.durationSeconds;
    exerciseTimerState = {
      remaining: restartRemaining,
      endAt: Date.now() + restartRemaining * 1000,
      stageIndex: getExerciseTimerStageInfo(exercise, restartRemaining).index,
    };
    if (exerciseTimerSoundEnabled) void prepareExerciseTimerAudio();
    exerciseTimerId = window.setInterval(updateExerciseTimerDisplay, 250);
  }
  updateExerciseTimerDisplay();
}

function cancelRestTimer() {
  if (restTimerId) window.clearInterval(restTimerId);
  restTimerId = null;
  restState = null;
}

function finishRestTimer() {
  if (!restState) return;
  const nextIndex = restState.nextIndex;
  cancelRestTimer();
  activeExerciseIndex = nextIndex;
  activeGuideTab = "steps";
  stepMotion = "forward";
  renderWorkout();
}

function updateRestTimerDisplay() {
  if (!restState) return;
  const remaining = window.ExerciseGuides.getRemainingRestSeconds(restState.endAt);
  restState.remaining = remaining;
  const number = elements.exerciseList.querySelector("[data-rest-seconds]");
  const ring = elements.exerciseList.querySelector("[data-rest-ring]");
  if (number) number.textContent = String(remaining);
  if (ring) ring.style.setProperty("--rest-progress", `${(remaining / restState.duration) * 360}deg`);
  if (remaining <= 0) finishRestTimer();
}

function startRestTimer(nextIndex) {
  cancelRestTimer();
  const duration = 60;
  restState = { duration, remaining: duration, endAt: Date.now() + duration * 1000, nextIndex };
  renderWorkout();
  restTimerId = window.setInterval(updateRestTimerDisplay, 250);
}

function adjustActiveRest(delta) {
  if (!restState) return;
  const remaining = window.ExerciseGuides.getRemainingRestSeconds(restState.endAt);
  const adjusted = window.ExerciseGuides.adjustRestDuration(remaining, delta);
  restState.duration = adjusted;
  restState.remaining = adjusted;
  restState.endAt = Date.now() + adjusted * 1000;
  updateRestTimerDisplay();
}

function getExerciseProgressMap(workout) {
  const dayStore = progressStore[todayKey()] || {};
  const saved = dayStore[workout.id] || {};
  // 改名后沿用旧动作记录；新名称的明确勾选或取消优先。
  const progress = { ...saved };
  if (saved["哑铃飞鸟"] === undefined && saved["夹胸 / 飞鸟"] !== undefined) {
    progress["哑铃飞鸟"] = saved["夹胸 / 飞鸟"];
  }
  const previousReverseFly = saved["坐姿哑铃反向飞鸟"] ?? saved["俯身飞鸟"];
  if (saved["单臂扶凳反向飞鸟"] === undefined && previousReverseFly !== undefined) {
    progress["单臂扶凳反向飞鸟"] = previousReverseFly;
  }
  const previousCore = saved["坐姿器械卷腹"] ?? saved["核心收尾"] ?? saved["卷腹 / 平板支撑"];
  if (saved["器械支撑举膝"] === undefined && previousCore !== undefined) {
    progress["器械支撑举膝"] = previousCore;
  }
  if (saved["坐姿器械推胸"] === undefined && saved["俯卧撑或器械推胸"] !== undefined) {
    progress["坐姿器械推胸"] = saved["俯卧撑或器械推胸"];
  }
  if (saved["哑铃弯举"] === undefined && saved["二头或三头补强"] !== undefined) {
    progress["哑铃弯举"] = saved["二头或三头补强"];
  }
  if (saved["单车"] === undefined && saved["椭圆机或单车"] !== undefined) {
    progress["单车"] = saved["椭圆机或单车"];
  }
  return progress;
}

function countCompletedExercises(workout) {
  const progress = getExerciseProgressMap(workout);
  const total = workout.exercises.length;
  const completed = workout.exercises.filter((exercise) => progress[exercise.name]).length;
  return { completed, total };
}

function isWorkoutComplete(workout) {
  const { completed, total } = countCompletedExercises(workout);
  return total > 0 && completed === total;
}

function setExerciseCompleted(workoutId, exerciseName, checked) {
  const day = todayKey();
  progressStore[day] = progressStore[day] || {};
  progressStore[day][workoutId] = progressStore[day][workoutId] || {};
  progressStore[day][workoutId][exerciseName] = checked;
  saveProgressStore();
}

function completeWorkout(workout) {
  workout.exercises.forEach((exercise) => {
    setExerciseCompleted(workout.id, exercise.name, true);
  });
}

function populateInputs() {
  elements.heightCm.value = state.heightCm ?? "";
  elements.weightKg.value = state.weightKg ?? "";
  elements.workStartTime.value = state.workStartTime;
  elements.workEndTime.value = state.workEndTime;
  elements.goal.value = state.goal;
}

function getAiContextText() {
  const bmiInfo = getBmiInfo(Number(state.heightCm), Number(state.weightKg));
  const workout = getActiveWorkout();
  const goalLabel = goalConfig[state.goal]?.label || "训练";
  const workoutText = workout ? `今天是「${workout.title}」` : "今天还没选训练日";
  return `${goalLabel} · BMI ${bmiInfo.bmi}（${bmiInfo.label}） · ${workoutText}`;
}

function getAiCoachContext() {
  const workout = getActiveWorkout();
  const bmiInfo = getBmiInfo(Number(state.heightCm), Number(state.weightKg));

  return {
    summary: getAiContextText(),
    profile: {
      heightCm: state.heightCm,
      weightKg: state.weightKg,
      bmi: bmiInfo.bmi,
      bmiLabel: bmiInfo.label,
      goal: goalConfig[state.goal]?.label || state.goal,
      trainDaysPerWeek: state.trainDaysPerWeek,
    },
    todayWorkout: workout
      ? {
          title: workout.title,
          focus: workout.focus,
          duration: workout.duration,
          currentExercise: workout.exercises?.[activeExerciseIndex]?.name || "",
          exercises: workout.exercises.map((exercise) => ({
            name: exercise.name,
            sets: exercise.sets,
            note: exercise.note,
          })),
        }
      : null,
  };
}

function renderAiContext() {
  if (!elements.aiContextCard) return;
  elements.aiContextCard.textContent = `${getAiContextText()}。优先给安全、适合新手的建议。`;
}

function buildAiCoachAnswer(question) {
  const text = question.trim();
  const normalized = text.toLowerCase();
  const workout = getActiveWorkout();
  const workoutTitle = workout ? workout.title : "今天的训练";
  const currentExercise = workout?.exercises?.[activeExerciseIndex]?.name;
  const hasLegSignal = /腿|膝|髋|脚|踝|小腿|大腿|臀|深蹲|箭步|硬拉|单车/.test(text);
  const hasKneeSignal = /膝|膝盖|深蹲|箭步/.test(text);
  const hasBackSignal = /腰|背痛|下背|硬拉/.test(text);
  const hasShoulderSignal = /肩|手腕|腕|肘|胳膊|手臂/.test(text);
  const hasSorenessSignal = /酸|酸痛|疲劳|累|恢复|抽筋/.test(text);
  const hasPainSignal = /疼|痛|不舒服|刺|麻|肿|扭|拉伤/.test(text);
  const hasTrainingSignal = /练|训练|动作|组|重量|次数|恢复|拉伸|热身|深蹲|卷腹|卧推|硬拉|划船|推举|跑步|慢走|核心|饮食|蛋白|减脂|增肌|腿|膝|腰|背|肩|腕|肘|酸|疼|痛|麻|肿|抽筋/.test(text);

  if (!hasTrainingSignal) {
    return {
      title: "说具体点",
      lead: "说清楚位置、动作和感觉，比如卷腹腰酸，我才能给你更准确的调整。",
      steps: [],
      warning: "说清问题练得更准",
    };
  }

  if (hasLegSignal || hasKneeSignal) {
    return {
      title: hasKneeSignal ? "可以降级" : "腿部降级",
      lead: `今天可以练，先避开「${currentExercise || workoutTitle}」，改慢走、上肢或核心，让腿部舒服一点。`,
      steps: [],
      warning: "稳住节奏继续变强",
    };
  }

  if (hasBackSignal) {
    return {
      title: "可以换练",
      lead: `今天可以练，先避开「${currentExercise || workoutTitle}」这类受力动作，改轻走和温和活动。`,
      steps: [],
      warning: "稳住节奏继续变强",
    };
  }

  if (hasShoulderSignal) {
    return {
      title: "上肢降级",
      lead: "今天可以练，推举卧推先降级，改轻重量活动，让关节先保持舒服。",
      steps: [],
      warning: "稳住节奏继续变强",
    };
  }

  if (hasSorenessSignal || hasPainSignal) {
    return {
      title: "可以轻练",
      lead: "普通酸就轻活动，刺痛肿麻就绕开疼点，先把安全放在前面。",
      steps: [],
      warning: "稳住节奏继续变强",
    };
  }

  if (/吃|饮食|蛋白|饭|热量|减脂|增肌/.test(text)) {
    return {
      title: "先补基础",
      lead: "训练后补蛋白和主食，减脂也要吃稳一点，身体才有力气恢复。",
      steps: [],
      warning: "吃练睡稳继续变强",
    };
  }

  return {
    title: "可以降级",
    lead: "今天可以练，降重量、减次数或改恢复日，让训练更稳也更容易坚持。",
    steps: [],
    warning: "稳住节奏继续变强",
  };
}

function renderAiMessage(role, content) {
  if (!elements.aiChatLog) return;
  const isUser = role === "user";
  const message = document.createElement("article");
  message.className = `ai-message ${isUser ? "is-user" : "is-assistant"}`;

  if (isUser) {
    message.innerHTML = `<p>${escapeHtml(content)}</p>`;
  } else {
    message.innerHTML = renderAssistantAnswer(content);
  }

  elements.aiChatLog.appendChild(message);
  elements.aiChatLog.scrollTop = elements.aiChatLog.scrollHeight;
  return message;
}

function updateAiMessage(message, content) {
  if (!message) return;
  message.innerHTML = renderAssistantAnswer(content);
  elements.aiChatLog.scrollTop = elements.aiChatLog.scrollHeight;
}

function cleanAnswerText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function normalizeTrainingPrinciple(value) {
  const text = String(value || "").replace(/[^\u4e00-\u9fa5]/g, "");
  if (text.length >= 8 && !/[不停疼痛伤病医麻肿]/.test(text)) return text.slice(0, 8);
  return "稳住节奏继续变强";
}

function compactAiAnswer(content) {
  const firstStep = Array.isArray(content.steps) ? content.steps.find(Boolean) : "";
  const leadSource = content.lead || firstStep;

  return {
    title: cleanAnswerText(content.title),
    lead: cleanAnswerText(leadSource),
    warning: normalizeTrainingPrinciple(content.warning),
  };
}

function renderAssistantAnswer(content) {
  const answer = compactAiAnswer(content);
  return `
    <span>${escapeHtml(answer.title)}</span>
    <p>${escapeHtml(answer.lead)}</p>
    <strong>训练原则：${escapeHtml(answer.warning)}</strong>
  `;
}

function normalizeAiAnswer(value, fallbackQuestion) {
  const fallback = buildAiCoachAnswer(fallbackQuestion);
  if (!value || typeof value !== "object") return fallback;

  return {
    title: typeof value.title === "string" && value.title.trim() ? value.title.trim() : fallback.title,
    lead: typeof value.lead === "string" && value.lead.trim() ? value.lead.trim() : fallback.lead,
    steps: Array.isArray(value.steps) && value.steps.length
      ? value.steps.slice(0, 1).map((step) => String(step).trim()).filter(Boolean)
      : fallback.steps,
    warning: typeof value.warning === "string" && value.warning.trim() ? value.warning.trim() : fallback.warning,
  };
}

async function fetchAiCoachAnswer(question) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

  const response = await fetch(AI_COACH_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    signal: controller.signal,
    body: JSON.stringify({
      question,
      context: getAiCoachContext(),
    }),
  }).catch((error) => {
    const networkError = new Error(error.name === "AbortError" ? "ai_request_timeout" : "ai_network_unreachable");
    networkError.code = networkError.message;
    throw networkError;
  }).finally(() => {
    window.clearTimeout(timeoutId);
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    const error = new Error(errorPayload.code || `AI request failed: ${response.status}`);
    error.code = errorPayload.code || "";
    throw error;
  }

  const data = await response.json();
  return normalizeAiAnswer(data.answer, question);
}

function setAiQuestionBusy(isBusy) {
  if (elements.aiAskButton) {
    elements.aiAskButton.disabled = isBusy;
    elements.aiAskButton.textContent = isBusy ? "思考中..." : "问 AI";
  }
  if (elements.aiQuestionInput) {
    elements.aiQuestionInput.disabled = isBusy;
  }
}

async function askAiCoach(question) {
  const cleanQuestion = question.trim();
  if (!cleanQuestion) {
    elements.aiQuestionInput?.focus();
    return;
  }
  if (!isUsefulAiQuestion(cleanQuestion)) {
    renderAiMessage("user", cleanQuestion);
    renderAiMessage("assistant", buildAiCoachAnswer(cleanQuestion));
    if (elements.aiQuestionInput) {
      elements.aiQuestionInput.value = "";
      elements.aiQuestionInput.focus();
    }
    return;
  }
  renderAiMessage("user", cleanQuestion);
  const pendingMessage = renderAiMessage("assistant", {
    title: "思考中",
    lead: "我先看一下你的训练状态，再给你更稳妥的建议。",
    steps: [],
    warning: "稳住节奏继续变强",
  });
  if (elements.aiQuestionInput) {
    elements.aiQuestionInput.value = "";
  }
  setAiQuestionBusy(true);

  try {
    updateAiMessage(pendingMessage, await fetchAiCoachAnswer(cleanQuestion));
  } catch {
    const fallback = buildAiCoachAnswer(cleanQuestion);
    updateAiMessage(pendingMessage, {
      ...fallback,
      warning: "稳住节奏继续变强",
    });
  } finally {
    setAiQuestionBusy(false);
    elements.aiQuestionInput?.focus();
  }
}

function submitAiCoachQuestion() {
  askAiCoach(elements.aiQuestionInput?.value || "");
}

function isUsefulAiQuestion(question) {
  const text = question.replace(/\s+/g, "");
  if (text.length < 3) return false;
  if (!/[\u4e00-\u9fa5a-zA-Z0-9]/.test(text)) return false;
  return /练|训练|动作|组|重量|次数|恢复|拉伸|热身|深蹲|卷腹|卧推|硬拉|划船|推举|跑步|慢走|核心|饮食|蛋白|减脂|增肌|腿|膝|腰|背|肩|腕|肘|酸|疼|痛|麻|肿|抽筋/.test(text);
}

function resetAiCoachChat() {
  if (!elements.aiChatLog) return;
  elements.aiChatLog.innerHTML = "";
  renderAiMessage("assistant", {
    title: "直接说问题",
    lead: "说位置和感觉，比如膝盖疼、腿酸、腰紧，我会按你的情况给建议。",
    steps: [],
    warning: "稳住节奏继续变强",
  });
}

function renderBmiModalPreview() {
  if (!elements.bmiModalValue || !elements.bmiModalLabel) return;
  const bmiInfo = getBmiInfo(
    Number(elements.bmiHeightInput?.value || 0),
    Number(elements.bmiWeightInput?.value || 0),
  );
  elements.bmiModalValue.textContent = bmiInfo.bmi;
  elements.bmiModalLabel.textContent = bmiInfo.label;
}

function showModal(modal) {
  if (!modal) return;
  const pendingClose = modalCloseTimers.get(modal);
  if (pendingClose) {
    window.clearTimeout(pendingClose);
    modalCloseTimers.delete(modal);
  }
  const focusedElement = document.activeElement;
  if (focusedElement instanceof HTMLElement && !modal.contains(focusedElement)) {
    modalPreviousFocus.set(modal, focusedElement);
  }
  modal.classList.remove("is-closing");
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("has-modal-open");
}

function hideModal(modal) {
  if (!modal || modal.hidden || modal.classList.contains("is-closing")) return;
  modal.setAttribute("aria-hidden", "true");
  modal.classList.add("is-closing");
  const timeoutId = window.setTimeout(() => {
    modal.hidden = true;
    modal.classList.remove("is-closing");
    modalCloseTimers.delete(modal);
    const hasOpenModal = [elements.bmiModal, elements.aiModal, elements.tutorialSheet, elements.stretchModal].some((item) => item && !item.hidden);
    document.body.classList.toggle("has-modal-open", hasOpenModal);
    const previousFocus = modalPreviousFocus.get(modal);
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    modalPreviousFocus.delete(modal);
    if (modal === elements.stretchModal) syncStretchVideoPlayback();
  }, MODAL_EXIT_DURATION_MS);
  modalCloseTimers.set(modal, timeoutId);
}

function openBmiModal() {
  if (!elements.bmiModal) return;
  if (elements.bmiHeightInput) {
    elements.bmiHeightInput.value = state.heightCm ?? "";
  }
  if (elements.bmiWeightInput) {
    elements.bmiWeightInput.value = state.weightKg ?? "";
  }
  renderBmiModalPreview();
  showModal(elements.bmiModal);
  window.setTimeout(() => elements.bmiHeightInput?.focus(), 80);
}

function closeBmiModal() {
  hideModal(elements.bmiModal);
}

function openAiModal() {
  if (!elements.aiModal) return;
  renderAiContext();
  resetAiCoachChat();
  showModal(elements.aiModal);
  window.setTimeout(() => elements.aiQuestionInput?.focus(), 80);
}

function closeAiModal() {
  hideModal(elements.aiModal);
}

function getStretchSummary(items) {
  const seconds = window.StretchGuide.getHoldSeconds(items);
  const minutes = Math.floor(seconds / 60);
  const duration = minutes ? `${minutes} 分${seconds % 60 ? ` ${seconds % 60} 秒` : "钟"}` : `${seconds} 秒`;
  return items.length
    ? `${items.length} 项 · 保持约 ${duration}`
    : "暂未匹配到拉伸，请按今天练到的部位选择。";
}

function renderStretchMedia(item, { warmup = false, compact = false } = {}) {
  if (!item.media) return "";
  return `
    <figure class="stretch-media" data-stretch-figure>
      ${item.media.type === "video" ? `
        <video data-stretch-video data-src="${escapeHtml(item.media.src)}" data-poster="${escapeHtml(item.media.poster)}" aria-label="${escapeHtml(item.media.alt)}" muted loop playsinline preload="none"></video>
      ` : `<picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="${escapeHtml(item.media.poster)}">
        <img src="${escapeHtml(item.media.src)}" alt="${escapeHtml(item.media.alt)}" width="180" height="180" loading="lazy" decoding="async" data-stretch-media>
      </picture>`}
      <div class="stretch-media-fallback" hidden>示范暂时无法加载，请按文字步骤做。</div>
      <figcaption>
        <a href="${escapeHtml(item.media.attributionUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.media.attribution)}</a>
        ${item.media.approximate ? `<small>近似示范：${escapeHtml(item.media.note)}</small>` : ""}
        ${compact ? "" : `<small>${warmup ? "动态热身，慢速重复，不用长时间停住。" : `看清姿势后保持约 ${item.seconds} 秒，不用跟着反复做。`}</small>`}
      </figcaption>
    </figure>`;
}

function renderWarmupQuickFacts(item) {
  const facts = [
    { label: "节奏", value: item.tempo },
    { label: "呼吸", value: item.breathing },
  ].filter((fact) => fact.value);
  if (!facts.length) return "";
  return `<div class="stretch-quick-facts" role="group" aria-label="热身节奏与呼吸">${facts.map((fact) => `
    <div class="stretch-quick-fact"><span>${fact.label}</span><strong>${escapeHtml(fact.value)}</strong></div>
  `).join("")}</div>`;
}

function renderStretchCards(items, { warmup = false, carousel = false } = {}) {
  if (carousel) return items.map((item, index) => `
    <article class="stretch-slide${warmup ? " is-warmup" : ""}" data-stretch-slide="${index}" data-carousel-slide role="group" aria-roledescription="幻灯片" aria-label="${index + 1} / ${items.length} · ${escapeHtml(item.title)}" ${index ? 'inert aria-hidden="true"' : 'aria-hidden="false"'}>
      <header class="stretch-slide-head">
        <span class="stretch-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <div class="stretch-item-heading"><h3>${escapeHtml(item.title)}</h3><small>${escapeHtml(item.area)}</small></div>
        <span class="stretch-hold">${warmup ? escapeHtml(item.repetitions) : `${item.sides === 2 ? "每侧 " : ""}${item.seconds} 秒`}</span>
      </header>
      ${renderStretchMedia(item, { warmup, compact: true })}
      <div class="stretch-memory-cue"><span>口诀</span><strong>${escapeHtml(item.memoryCue || item.cue)}</strong></div>
      ${warmup ? renderWarmupQuickFacts(item) : ""}
      <p class="stretch-slide-note">${escapeHtml(item.safetyNote || item.avoid)}</p>
      <details class="stretch-slide-details">
        <summary>动作细节</summary>
        <p class="stretch-cue">${escapeHtml(item.cue)}</p>
        <ol>${item.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
        <p class="stretch-avoid">${escapeHtml(item.avoid)}</p>
      </details>
    </article>
  `).join("");
  return items.map((item, index) => `
    <details class="stretch-item" ${index === 0 ? "open" : ""}>
      <summary>
        <span class="stretch-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <span class="stretch-item-heading"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.area)}</small></span>
        <span class="stretch-time">${warmup ? escapeHtml(item.repetitions) : `${item.sides === 2 ? "每侧 " : ""}${item.seconds} 秒`}</span>
      </summary>
      <div class="stretch-item-content">
        ${renderStretchMedia(item, { warmup })}
        <div class="stretch-instructions">
          ${warmup ? renderWarmupQuickFacts(item) : ""}
          <p class="stretch-cue">${escapeHtml(item.cue)}</p>
          <ol>${item.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
          <p class="stretch-avoid">${escapeHtml(item.avoid)}</p>
        </div>
      </div>
    </details>
  `).join("");
}

function syncStretchVideoPlayback() {
  const modalVisible = elements.stretchModal?.hidden === false;
  const modalOpen = modalVisible && !elements.stretchModal.classList?.contains("is-closing");
  const scopes = [
    { list: elements.warmupList, visible: activeModule === "stretch" && !modalVisible },
    { list: elements.stretchPageList, visible: activeModule === "stretch" && !modalVisible },
    { list: elements.stretchList, visible: modalOpen },
  ];
  scopes.forEach(({ list, visible }) => list?.querySelectorAll("[data-stretch-video]").forEach((video) => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const slide = video.closest("[data-stretch-slide]");
    const selectedIndex = list === elements.stretchList ? stretchSlideIndex : (guideCarousels.get(list)?.index || 0);
    const cardVisible = slide ? Number(slide.dataset.stretchSlide) === selectedIndex : video.closest("details")?.open;
    const isOpen = visible && !document.hidden && !video.hidden && cardVisible;
    if (isOpen && video.dataset.poster && !video.getAttribute("poster")) video.poster = video.dataset.poster;
    if (isOpen && !reduceMotion) {
      if (!video.getAttribute("src")) video.src = video.dataset.src;
      video.play()?.catch(() => {});
    } else video.pause();
  }));
}

function renderWarmupGuide(workout = getActiveWorkout()) {
  if (!workout || !elements.warmupList || !window.StretchGuide) return;
  const items = window.StretchGuide.getWorkoutWarmups(workout, { mediaEnabled: EXERCISE_MEDIA_ENABLED });
  elements.warmupSummary.textContent = items.length ? `${items.length} 项 · 动态活动` : "";
  elements.warmupList.querySelectorAll("[data-stretch-video]").forEach((video) => video.pause());
  elements.warmupList.innerHTML = renderStretchCards(items, { warmup: true, carousel: true });
  bindStretchMedia(elements.warmupList);
  setupGuideCarousel(elements.warmupList, elements.warmupNavigation);
}

// 页面上的器械、热身和拉伸共用同一套滑动与键盘交互，各自维护位置。
function setupGuideCarousel(list, navigation) {
  list.onscroll = null;
  list.onkeydown = null;
  if (list.style) list.style.height = "";
  const slides = [...list.querySelectorAll("[data-carousel-slide]")];
  const carousel = {
    list, navigation, slides, index: 0,
    previous: navigation.querySelector("[data-carousel-previous]"),
    next: navigation.querySelector("[data-carousel-next]"),
    position: navigation.querySelector("[data-carousel-position]"),
  };
  guideCarousels.set(list, carousel);
  navigation.hidden = !slides.length;
  list.scrollLeft = 0;
  if (!slides.length) return;
  updateGuideCarousel(carousel, 0);
  list.querySelectorAll("details").forEach((details) => details.addEventListener("toggle", () => syncGuideCarouselHeight(carousel)));
  carousel.previous.onclick = () => goToGuideSlide(list, carousel.index - 1);
  carousel.next.onclick = () => goToGuideSlide(list, carousel.index + 1);
  list.onscroll = () => {
    const origin = slides[0].offsetLeft;
    const nearest = slides.reduce((best, slide, index) =>
      Math.abs(slide.offsetLeft - origin - list.scrollLeft) < Math.abs(slides[best].offsetLeft - origin - list.scrollLeft) ? index : best, 0);
    if (nearest !== carousel.index) updateGuideCarousel(carousel, nearest);
  };
  list.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = { ArrowLeft: carousel.index - 1, ArrowRight: carousel.index + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    goToGuideSlide(list, index);
  };
}

function updateGuideCarousel(carousel, index) {
  const { list, slides, previous, next, position } = carousel;
  carousel.index = index;
  if (slides.some((slide, i) => i !== index && slide.contains(document.activeElement))) list.focus({ preventScroll: true });
  slides.forEach((slide, i) => {
    slide.inert = i !== index;
    slide.setAttribute("aria-hidden", String(i !== index));
    if (i !== index) slide.querySelectorAll("details").forEach((details) => { details.open = false; });
  });
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  position.textContent = `${index + 1} / ${slides.length}`;
  if ([previous, next].some((control) => control.disabled && control === document.activeElement)) list.focus({ preventScroll: true });
  syncGuideCarouselHeight(carousel);
  syncStretchVideoPlayback();
}

function syncGuideCarouselHeight({ list, slides, index }) {
  const height = slides[index]?.offsetHeight;
  if (height && list.style) list.style.height = `${height}px`;
}

function goToGuideSlide(list, index, { instant = false } = {}) {
  const carousel = guideCarousels.get(list);
  if (!carousel?.slides.length) return;
  const nextIndex = Math.max(0, Math.min(carousel.slides.length - 1, index));
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (instant || reduceMotion) updateGuideCarousel(carousel, nextIndex);
  list.scrollTo({ left: carousel.slides[nextIndex].offsetLeft - carousel.slides[0].offsetLeft, behavior: instant || reduceMotion ? "instant" : "smooth" });
}

function syncGuideCarouselLayouts() {
  guideCarousels.forEach(({ list, index }) => {
    if (list.clientWidth) goToGuideSlide(list, index, { instant: true });
  });
}

function bindStretchMedia(scope) {
  scope.querySelectorAll("details").forEach((details) => details.addEventListener("toggle", syncStretchVideoPlayback));
  scope.querySelectorAll("[data-stretch-video]").forEach((video) => {
    video.addEventListener("error", () => {
      video.hidden = true;
      video.closest("figure").querySelector(".stretch-media-fallback").hidden = false;
    }, { once: true });
  });
  scope.querySelectorAll("[data-stretch-media]").forEach((img) => {
    img.addEventListener("error", () => {
      const figure = img.closest("[data-stretch-figure]");
      if (!figure) return;
      figure.querySelector("picture").hidden = true;
      figure.querySelector(".stretch-media-fallback").hidden = false;
    }, { once: true });
  });
}

function renderStretchContent(workout, { summary, safety, list, carousel = false }) {
  const isRecovery = workout.type === "recovery";
  const items = window.StretchGuide.getWorkoutStretches(workout, {
    mediaEnabled: EXERCISE_MEDIA_ENABLED,
  });
  summary.hidden = isRecovery;
  safety.hidden = isRecovery;
  summary.textContent = isRecovery ? "" : getStretchSummary(items);
  list.querySelectorAll("[data-stretch-video]").forEach((video) => video.pause());
  list.innerHTML = isRecovery
    ? '<p class="stretch-rest-message">休息是为了更好的下一次全神贯注</p>'
    : renderStretchCards(items, { carousel });
  bindStretchMedia(list);
  return items;
}

function renderStretchList() {
  if (!stretchWorkout || !window.StretchGuide) return;
  const items = renderStretchContent(stretchWorkout, {
    summary: elements.stretchSummary, safety: elements.stretchSafety, list: elements.stretchList,
    carousel: true,
  });
  stretchSlideIndex = 0;
  stretchSlideCount = items.length;
  elements.stretchDots.innerHTML = items.map((item, index) => `<button type="button" class="stretch-dot" data-stretch-dot="${index}" aria-label="第 ${index + 1} 项：${escapeHtml(item.title)}" aria-controls="stretchList"></button>`).join("");
  updateStretchNavigation();
}

function updateStretchNavigation() {
  const focusedControl = document.activeElement;
  const hasSlides = stretchSlideCount > 0;
  const isLast = stretchSlideIndex >= stretchSlideCount - 1;
  elements.stretchNavigation.hidden = !hasSlides;
  elements.stretchPrevious.hidden = !hasSlides;
  elements.stretchPrevious.disabled = stretchSlideIndex === 0;
  elements.stretchNext.hidden = !hasSlides || isLast;
  elements.stretchModalDone.hidden = hasSlides && !isLast;
  elements.stretchPosition.textContent = hasSlides ? `${stretchSlideIndex + 1} / ${stretchSlideCount}` : "";
  if (focusedControl === elements.stretchNext && elements.stretchNext.hidden) elements.stretchModalDone.focus({ preventScroll: true });
  if (focusedControl === elements.stretchPrevious && elements.stretchPrevious.disabled) {
    (elements.stretchNext.hidden ? elements.stretchModalDone : elements.stretchNext).focus({ preventScroll: true });
  }
  elements.stretchList.querySelectorAll("[data-stretch-slide]").forEach((slide, index) => {
    const active = index === stretchSlideIndex;
    slide.inert = !active;
    slide.setAttribute("aria-hidden", String(!active));
    if (!active) slide.querySelectorAll("details").forEach((details) => { details.open = false; });
  });
  elements.stretchDots.querySelectorAll("[data-stretch-dot]").forEach((dot, index) => {
    if (index === stretchSlideIndex) dot.setAttribute("aria-current", "step");
    else dot.removeAttribute("aria-current");
  });
}

function goToStretchSlide(index, { scroll = true } = {}) {
  const slides = [...elements.stretchList.querySelectorAll("[data-stretch-slide]")];
  if (!slides.length) return;
  const nextIndex = Math.max(0, Math.min(slides.length - 1, index));
  if (scroll) {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    elements.stretchList.scrollTo({ left: slides[nextIndex].offsetLeft - slides[0].offsetLeft, behavior: reduceMotion ? "instant" : "smooth" });
    elements.stretchModal.querySelector(".stretch-modal-scroll").scrollTop = 0;
    return;
  }
  stretchSlideIndex = nextIndex;
  // 滑走的卡片不再进入 Tab 顺序；原焦点在卡片内时移回轮播。
  if (slides.some((slide, i) => i !== stretchSlideIndex && slide.contains(document.activeElement))) {
    elements.stretchList.focus({ preventScroll: true });
  }
  updateStretchNavigation();
  syncStretchVideoPlayback();
}

function syncStretchSlideFromScroll() {
  const slides = [...elements.stretchList.querySelectorAll("[data-stretch-slide]")];
  if (!slides.length) return;
  const left = elements.stretchList.scrollLeft;
  const nearest = slides.reduce((best, slide, index) => Math.abs(slide.offsetLeft - slides[0].offsetLeft - left) < Math.abs(slides[best].offsetLeft - slides[0].offsetLeft - left) ? index : best, 0);
  if (nearest !== stretchSlideIndex) goToStretchSlide(nearest, { scroll: false });
}

function bindStretchCarousel() {
  elements.stretchPrevious?.addEventListener("click", () => goToStretchSlide(stretchSlideIndex - 1));
  elements.stretchNext?.addEventListener("click", () => goToStretchSlide(stretchSlideIndex + 1));
  elements.stretchDots?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-stretch-dot]");
    if (dot) goToStretchSlide(Number(dot.dataset.stretchDot));
  });
  elements.stretchList?.addEventListener("scroll", syncStretchSlideFromScroll, { passive: true });
  elements.stretchList?.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = { ArrowLeft: stretchSlideIndex - 1, ArrowRight: stretchSlideIndex + 1, Home: 0, End: stretchSlideCount - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    goToStretchSlide(index);
  });
  window.addEventListener("resize", () => {
    if (elements.stretchModal.hidden) return;
    const slides = [...elements.stretchList.querySelectorAll("[data-stretch-slide]")];
    if (slides.length) elements.stretchList.scrollTo({ left: slides[stretchSlideIndex].offsetLeft - slides[0].offsetLeft, behavior: "instant" });
  });
}

function renderStretchPage() {
  if (!elements.stretchPageList || !window.StretchGuide) return;
  const workout = getActiveWorkout();
  if (!workout) return;
  const isRecovery = workout.type === "recovery";
  elements.stretchPageContext.textContent = `${workout.day} · ${workout.title}`;
  elements.warmupSection.hidden = isRecovery;
  elements.stretchDayDivider.hidden = isRecovery;
  elements.postWorkoutStretchHead.hidden = isRecovery;
  renderWarmupGuide(workout);
  renderStretchContent(workout, {
    summary: elements.stretchPageSummary, safety: elements.stretchPageSafety, list: elements.stretchPageList,
    carousel: true,
  });
  setupGuideCarousel(elements.stretchPageList, elements.stretchPageNavigation);
  syncStretchVideoPlayback();
}

function openStretchModal(workout = getActiveWorkout(), { automatic = false } = {}) {
  if (!workout || !elements.stretchModal || !window.StretchGuide) return false;
  stretchWorkout = workout;
  elements.stretchContext.textContent = `${workout.day} · ${workout.title}`;
  elements.stretchTitle.textContent = workout.type === "recovery" ? "恢复日" : automatic ? "训练完成，拉伸一下" : "练后拉伸";
  elements.stretchModal.querySelector("[role='dialog']").setAttribute("aria-describedby", workout.type === "recovery" ? "stretchList" : "stretchSafety");
  renderStretchList();
  elements.stretchModal.querySelector(".stretch-modal-scroll").scrollTop = 0;
  showModal(elements.stretchModal);
  elements.stretchList.scrollLeft = 0;
  syncStretchVideoPlayback();
  // 动作卡会重渲染；用常驻入口接回焦点，避免返回已移除的复选框。
  modalPreviousFocus.set(elements.stretchModal, elements.stretchOpenButton);
  elements.stretchModalClose.focus({ preventScroll: true });
  return true;
}

function closeStretchModal() {
  hideModal(elements.stretchModal);
  syncStretchVideoPlayback();
}

function promptPostWorkoutStretch(workout, wasComplete) {
  if (!workout || wasComplete || !isWorkoutComplete(workout)) return;
  const key = `${todayKey()}:${workout.id}`;
  if (stretchPromptedWorkouts.has(key)) return;
  if (openStretchModal(workout, { automatic: true })) stretchPromptedWorkouts.add(key);
}

function finishActiveWorkout() {
  const workout = getActiveWorkout();
  if (!workout) return;
  const wasComplete = isWorkoutComplete(workout);
  cancelExerciseTimer();
  cancelRestTimer();
  completeWorkout(workout);
  renderWeeklyPlan();
  renderWorkout();
  promptPostWorkoutStretch(workout, wasComplete);
}

function renderTutorialSheet(exercise, guide, tutorialUrl) {
  elements.tutorialSheetTitle.textContent = exercise.name;
  elements.tutorialSheetSummary.textContent = exercise.note || "先看一遍动作路线，再慢慢跟着做。";
  elements.tutorialSheetCue.textContent = guide.memoryCue;
  elements.tutorialSheetSteps.innerHTML = guide.steps.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  elements.tutorialSheetMistakes.innerHTML = guide.mistakes.slice(0, 2).map((item) => `<li>${escapeHtml(item)}</li>`).join("");

  const hasMedia = Boolean(guide.media);
  elements.tutorialSheetFigure.hidden = !hasMedia;
  elements.tutorialSheetMediaFallback.hidden = hasMedia;
  if (hasMedia) {
    elements.tutorialSheetImage.src = guide.media.src;
    elements.tutorialSheetImage.alt = guide.media.alt;
    elements.tutorialSheetMediaCredit.textContent = guide.media.attribution;
    if (guide.media.attributionUrl) {
      elements.tutorialSheetMediaCredit.href = guide.media.attributionUrl;
      elements.tutorialSheetMediaCredit.removeAttribute("aria-disabled");
    } else {
      elements.tutorialSheetMediaCredit.removeAttribute("href");
      elements.tutorialSheetMediaCredit.setAttribute("aria-disabled", "true");
    }
    elements.tutorialSheetMediaKind.hidden = !guide.media.approximate;
  }

  elements.tutorialSheetExternal.hidden = !tutorialUrl;
  elements.tutorialSheetExternal.parentElement.classList.toggle("is-single-action", !tutorialUrl);
  if (tutorialUrl) elements.tutorialSheetExternal.href = tutorialUrl;
}

function openTutorialSheet() {
  const workout = getActiveWorkout();
  const exercise = workout?.exercises[activeExerciseIndex];
  if (!exercise || !elements.tutorialSheet) return;
  const guide = window.ExerciseGuides.getExerciseGuide(exercise, { mediaEnabled: EXERCISE_MEDIA_ENABLED });
  const tutorialUrl = state.goal === "muscleGain" ? tutorialLinks[exercise.name] : "";
  renderTutorialSheet(exercise, guide, tutorialUrl);
  showModal(elements.tutorialSheet);
  window.setTimeout(() => elements.tutorialSheetClose?.focus(), 80);
}

function closeTutorialSheet() {
  hideModal(elements.tutorialSheet);
}

function keepFocusInsideModal(event) {
  if (event.key !== "Tab") return;
  const modal = [elements.stretchModal, elements.tutorialSheet, elements.aiModal, elements.bmiModal]
    .find((item) => item && !item.hidden && !item.classList.contains("is-closing"));
  if (!modal) return;
  const focusable = Array.from(modal.querySelectorAll(
    'button:not([disabled]):not([hidden]), a[href]:not([hidden]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
  )).filter((item) => item.getClientRects().length > 0 && !item.closest("[inert]"));
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function bindTutorialSheetDrag() {
  const handle = elements.tutorialSheetHandle;
  const panel = elements.tutorialSheetPanel;
  if (!handle || !panel) return;
  let startY = null;
  let distance = 0;

  const finishDrag = (event) => {
    if (startY === null) return;
    if (handle.hasPointerCapture?.(event.pointerId)) handle.releasePointerCapture(event.pointerId);
    panel.classList.remove("is-dragging");
    startY = null;
    if (distance > 84) {
      panel.style.removeProperty("--tutorial-drag-y");
      closeTutorialSheet();
    } else {
      panel.classList.add("is-snapping-back");
      requestAnimationFrame(() => panel.style.removeProperty("--tutorial-drag-y"));
    }
    window.setTimeout(() => panel.classList.remove("is-snapping-back"), 220);
    distance = 0;
  };

  handle.addEventListener("pointerdown", (event) => {
    startY = event.clientY;
    distance = 0;
    handle.setPointerCapture?.(event.pointerId);
    panel.classList.add("is-dragging");
  });
  handle.addEventListener("pointermove", (event) => {
    if (startY === null) return;
    distance = Math.max(0, event.clientY - startY);
    panel.style.setProperty("--tutorial-drag-y", `${distance}px`);
  });
  handle.addEventListener("pointerup", finishDrag);
  handle.addEventListener("pointercancel", finishDrag);
}

function renderOverview() {
  const goalInfo = goalConfig[state.goal];
  if (elements.heroGoalLabel) elements.heroGoalLabel.textContent = `晚间训练 · ${goalInfo.label}`;
  const bmiInfo = getBmiInfo(Number(state.heightCm), Number(state.weightKg));

  elements.bmiValue.textContent = bmiInfo.bmi;
  elements.bmiLabel.textContent = bmiInfo.label;
  if (elements.goal) {
    elements.goal.value = state.goal;
  }
  if (elements.recommendedStart) {
    elements.recommendedStart.textContent = getStartWindow(state.workEndTime);
  }
  if (elements.recommendedDuration) {
    elements.recommendedDuration.textContent = goalInfo.durationText;
  }
  if (elements.goalSummary) {
    elements.goalSummary.textContent = getGoalSummary(state.goal);
  }
  if (elements.overviewHint) {
    elements.overviewHint.textContent = getOverviewHint(state.goal, bmiInfo);
  }
  if (elements.heroFrequency) {
    elements.heroFrequency.textContent = `每周 ${state.trainDaysPerWeek} 练`;
  }
  if (elements.heroDuration) {
    elements.heroDuration.textContent = `单次 ${goalInfo.durationText}`;
  }
  if (elements.calendarFrequency) {
    elements.calendarFrequency.textContent = `${state.trainDaysPerWeek}练`;
  }
  if (elements.calendarWorkStart) {
    elements.calendarWorkStart.textContent = state.workStartTime || "--:--";
  }
  if (elements.calendarWorkEnd) {
    elements.calendarWorkEnd.textContent = state.workEndTime || "--:--";
  }
  if (elements.calendarStartWindow) {
    elements.calendarStartWindow.textContent = getStartWindow(state.workEndTime);
  }
  renderGoalTabs();
}

function renderProfileCalendar() {
  if (!elements.calendarStrip) return;
  const plan = getCurrentPlan();
  const current = getActiveWorkout();

  elements.calendarStrip.innerHTML = plan.map((item, index) => {
    const isCurrent = current && item.id === current.id;
    const classes = [
      "calendar-day",
      item.type === "recovery" ? "is-recovery" : "is-train",
      isCurrent ? "is-current" : "",
    ].filter(Boolean).join(" ");

    return `
      <button type="button" class="${classes}" data-calendar-day-id="${item.id}" aria-label="${item.day}，${item.title}" aria-pressed="${!!isCurrent}">
        <span class="calendar-day-label">${item.day.replace("周", "")}</span>
        <span class="calendar-day-dot">${index + 1}</span>
      </button>
    `;
  }).join("");

  elements.calendarStrip.querySelectorAll("[data-calendar-day-id]").forEach((button) => {
    button.addEventListener("click", () => {
      activeDayId = button.dataset.calendarDayId;
      resetExerciseStepper();
      renderProfileCalendar();
      renderWeeklyPlan();
      renderWorkout();
      document.querySelector(`[data-day-id="${activeDayId}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
}

function renderGoalTabs() {
  if (!elements.goalTabs) return;
  elements.goalTabs.querySelectorAll("[data-goal]").forEach((button) => {
    const selected = button.dataset.goal === state.goal;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function formatNoteDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "今天";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${month}/${day}`;
}

function renderTrainingNotes() {
  if (!elements.noteList) return;
  const fiveDaysAgo = Date.now() - 5 * 24 * 60 * 60 * 1000;
  const recentNotes = trainingNotes
    .slice()
    .filter((note) => new Date(note.createdAt).getTime() >= fiveDaysAgo)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  if (!recentNotes.length) {
    elements.noteList.innerHTML = `<p class="note-empty">还没有小记，记一下今天的重量、组数或感受。</p>`;
    return;
  }

  elements.noteList.innerHTML = recentNotes.map((note) => `
    <article class="note-item">
      <span class="note-date">${formatNoteDate(note.createdAt)}</span>
      <p class="note-text">${escapeHtml(note.text)}</p>
    </article>
  `).join("");
}

function setNoteFormOpen(isOpen) {
  if (!elements.noteForm || !elements.noteAddButton) return;
  elements.noteForm.hidden = !isOpen;
  elements.noteAddButton.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    window.setTimeout(() => elements.noteInput?.focus(), 60);
  }
}

function saveTrainingNote() {
  const text = String(elements.noteInput?.value || "").replace(/\s+/g, " ").trim();
  if (!text) {
    elements.noteInput?.focus();
    return;
  }

  trainingNotes.unshift({
    id: `${Date.now()}`,
    text: text.slice(0, 120),
    createdAt: new Date().toISOString(),
  });
  trainingNotes = trainingNotes.slice(0, 20);
  saveTrainingNotes();
  if (elements.noteInput) elements.noteInput.value = "";
  setNoteFormOpen(false);
  renderTrainingNotes();
}

function renderFrequencyTabs() {
  elements.frequencyTabs.querySelectorAll("button").forEach((button) => {
    const selected = Number(button.dataset.frequency) === state.trainDaysPerWeek;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

function getPlanDate(item) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  const todayIndex = date.getDay() || 7;
  const targetIndex = getWeekdayIndex(item.day) || 7;
  date.setDate(date.getDate() - todayIndex + targetIndex);
  return date;
}

function formatPlanDate(item) {
  const date = getPlanDate(item);
  return `${date.getMonth() + 1}月${date.getDate()}日 · ${item.day}`;
}

function updatePlanCarouselUi(plan, previewIndex = null) {
  const selectedIndex = Math.max(0, plan.findIndex((item) => item.id === activeDayId));
  const activeIndex = previewIndex ?? selectedIndex;
  const activeItem = plan[activeIndex];
  if (!activeItem) return;

  elements.weeklyPlan.querySelectorAll("[data-day-id]").forEach((card, index) => {
    const active = index === activeIndex;
    card.classList.toggle("is-active", active);
    card.classList.toggle("is-before", index < activeIndex);
    card.classList.toggle("is-after", index > activeIndex);
    card.classList.toggle("is-near", Math.abs(index - activeIndex) === 1);
    card.setAttribute("aria-current", active ? "true" : "false");
  });
}

function getNearestPlanCardIndex() {
  const cards = Array.from(elements.weeklyPlan.querySelectorAll("[data-day-id]"));
  if (!cards.length) return -1;
  const railRect = elements.weeklyPlan.getBoundingClientRect();
  const railCenter = railRect.left + railRect.width / 2;
  return cards.reduce((nearest, card, index) => {
    const rect = card.getBoundingClientRect();
    const distance = Math.abs(rect.left + rect.width / 2 - railCenter);
    return distance < nearest.distance ? { index, distance } : nearest;
  }, { index: 0, distance: Number.POSITIVE_INFINITY }).index;
}

function scrollPlanCardIntoView(index, behavior = "smooth") {
  const card = elements.weeklyPlan.querySelectorAll("[data-day-id]")[index];
  if (!card) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  elements.weeklyPlan.scrollTo({
    left: card.offsetLeft - ((elements.weeklyPlan.clientWidth - card.offsetWidth) / 2),
    behavior: reduceMotion ? "auto" : behavior,
  });
}

function selectPlanDay(dayId, options = {}) {
  const plan = getCurrentPlan();
  const index = plan.findIndex((item) => item.id === dayId);
  if (index < 0) return;
  const changed = activeDayId !== dayId;
  activeDayId = dayId;
  if (changed) resetExerciseStepper();
  updatePlanCarouselUi(plan);
  renderProfileCalendar();
  renderWorkout();
  if (options.scroll !== false) scrollPlanCardIntoView(index, options.behavior || "smooth");
  if (options.focus) {
    elements.weeklyPlan.querySelector(`[data-day-id="${dayId}"]`)?.focus({ preventScroll: true });
  }
}

function movePlanCarousel(offset) {
  const plan = getCurrentPlan();
  const activeIndex = Math.max(0, plan.findIndex((item) => item.id === activeDayId));
  const nextIndex = Math.min(plan.length - 1, Math.max(0, activeIndex + offset));
  if (nextIndex === activeIndex) return;
  selectPlanDay(plan[nextIndex].id, { focus: true });
}

function renderWeeklyPlan() {
  const plan = getCurrentPlan();
  if (!plan.find((item) => item.id === activeDayId)) {
    activeDayId = getNearestPlanId(plan);
  }

  elements.weeklyPlan.innerHTML = plan.map((item, index) => {
    const active = item.id === activeDayId;
    const complete = isWorkoutComplete(item);
    const count = countCompletedExercises(item);
    return `
      <button type="button" class="day-card ${active ? "is-active" : ""} ${complete ? "is-complete" : ""}" data-day-id="${item.id}" aria-label="${formatPlanDate(item)}，${item.title}" aria-current="${active ? "true" : "false"}">
        <div class="day-card-shell">
          <div class="day-card-date-row">
            <span>${formatPlanDate(item)}</span>
            <small>${String(index + 1).padStart(2, "0")}</small>
          </div>
          <div class="day-top">
            <div>
              <strong>${item.day} · ${item.title}</strong>
              <p>${item.focus} · ${item.duration}</p>
            </div>
            <span class="pill ${complete ? "done" : ""}">${complete ? "已练完" : `${count.completed}/${count.total}`}</span>
          </div>
          <div class="pill-row">
            ${item.tags.map((tag) => `<span class="pill">${tag}</span>`).join("")}
          </div>
        </div>
      </button>
    `;
  }).join("");

  elements.weeklyPlan.querySelectorAll("[data-day-id]").forEach((button) => {
    button.addEventListener("click", () => {
      selectPlanDay(button.dataset.dayId);
    });
  });

  let scrollTimer = null;
  let scrollFrame = null;
  elements.weeklyPlan.onscroll = () => {
    if (scrollFrame === null) {
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = null;
        const previewIndex = getNearestPlanCardIndex();
        if (previewIndex >= 0) updatePlanCarouselUi(plan, previewIndex);
      });
    }
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const nearestIndex = getNearestPlanCardIndex();
      const nearestCard = elements.weeklyPlan.querySelectorAll("[data-day-id]")[nearestIndex];
      if (nearestCard && nearestCard.dataset.dayId !== activeDayId) {
        selectPlanDay(nearestCard.dataset.dayId, { scroll: false });
      } else {
        updatePlanCarouselUi(plan);
      }
    }, 110);
  };

  updatePlanCarouselUi(plan);
  requestAnimationFrame(() => {
    const activeIndex = Math.max(0, plan.findIndex((item) => item.id === activeDayId));
    scrollPlanCardIntoView(activeIndex, "auto");
  });
}

function renderWorkout() {
  const workout = getActiveWorkout();
  if (!workout) {
    elements.exerciseList.innerHTML = `<p class="empty-text">先选择一个训练日。</p>`;
    return;
  }

  const goalInfo = goalConfig[state.goal];
  const progress = countCompletedExercises(workout);

  elements.tonightTitle.textContent = `${workout.day} · ${workout.title}`;
  if (elements.heroWorkoutTitle) elements.heroWorkoutTitle.textContent = `${workout.day} · ${workout.title}`;
  if (elements.heroWorkoutDuration) elements.heroWorkoutDuration.textContent = workout.duration;
  elements.tonightMeta.innerHTML = `
    <span class="pill">目标：${goalInfo.label}</span>
    <span class="pill">部位：${workout.focus}</span>
    <span class="pill">${workout.duration}</span>
  `;
  elements.todayProgress.textContent = `今日完成 ${progress.completed}/${progress.total}`;
  elements.checkinButton.textContent = isWorkoutComplete(workout) ? "今天已打卡" : "今日完成打卡";
  elements.checkinButton.disabled = isWorkoutComplete(workout);

  const checkedMap = getExerciseProgressMap(workout);
  const totalExercises = workout.exercises.length;
  activeExerciseIndex = Math.min(Math.max(activeExerciseIndex, 0), Math.max(totalExercises - 1, 0));
  const exercise = workout.exercises[activeExerciseIndex];
  const guide = window.ExerciseGuides.getExerciseGuide(exercise, { mediaEnabled: EXERCISE_MEDIA_ENABLED });
  const complete = !!checkedMap[exercise.name];
  const equipmentTarget = exercise.equipment || "";
  const equipmentJumpLabel = exercise.equipment ? `看${equipmentLibrary[exercise.equipment].name}` : "";
  const equipmentNames = [exercise.equipment, exercise.extraEquipment]
    .filter(Boolean)
    .map((key) => equipmentLibrary[key]?.name)
    .filter(Boolean);
  const equipmentLabel = equipmentNames.length ? equipmentNames.join(" / ") : "徒手";
  const nextExercise = workout.exercises[activeExerciseIndex + 1];
  const percent = totalExercises ? Math.round(((activeExerciseIndex + 1) / totalExercises) * 100) : 0;
  const completionPercent = progress.total ? Math.round((progress.completed / progress.total) * 100) : 0;

  if (restState) {
    const nextExercise = workout.exercises[restState.nextIndex];
    const remaining = window.ExerciseGuides.getRemainingRestSeconds(restState.endAt);
    elements.exerciseList.innerHTML = `
      <section class="rest-player" aria-live="polite" aria-label="组间休息">
        <div class="rest-copy">
          <span class="stepper-kicker">动作完成 · 休息一下</span>
          <h3>下一项：${nextExercise.name}</h3>
          <p>喝一小口水，放松刚才发力的部位。呼吸稳下来后再继续。</p>
        </div>
        <div class="rest-ring" data-rest-ring style="--rest-progress: ${(remaining / restState.duration) * 360}deg">
          <div><strong data-rest-seconds>${remaining}</strong><span>秒</span></div>
        </div>
        <div class="rest-controls">
          <button type="button" data-rest-adjust="-15">-15 秒</button>
          <button type="button" class="step-nav-button step-nav-button-primary" data-rest-skip>跳过休息</button>
          <button type="button" data-rest-adjust="15">+15 秒</button>
        </div>
      </section>
    `;
    bindRestInteractions();
    return;
  }

  elements.exerciseList.innerHTML = `
    <div class="exercise-stepper is-${stepMotion}" aria-label="动作分步训练" aria-live="polite">
      <div class="stepper-head">
        <div>
          <span class="stepper-kicker">动作 ${activeExerciseIndex + 1}/${totalExercises}</span>
          <strong>${exercise.name}</strong>
          <p>${exercise.sets} · ${equipmentLabel}</p>
        </div>
        <div class="stepper-count">
          <span>完成度</span>
          <strong>${completionPercent}%</strong>
          <small>${progress.completed}/${progress.total}</small>
        </div>
      </div>
      <div class="stepper-progress-row">
        <span>当前进度</span>
        <div class="stepper-track" aria-hidden="true">
          <span style="width: ${percent}%"></span>
        </div>
      </div>
      <div class="stepper-dots" aria-label="选择动作" style="--exercise-count: ${totalExercises}">
        ${workout.exercises.map((item, index) => `
          <button
            type="button"
            class="${index === activeExerciseIndex ? "is-active" : ""} ${checkedMap[item.name] ? "is-complete" : ""}"
            data-step-index="${index}"
            aria-label="查看动作 ${index + 1}：${item.name}"
            ${index === activeExerciseIndex ? 'aria-current="step"' : ""}
          >
            ${index + 1}
          </button>
        `).join("")}
      </div>

      <article class="exercise-card exercise-card-focus ${complete ? "is-complete" : ""}">
        <div class="exercise-stage">
          <div class="exercise-stage-number">
            <span>${String(activeExerciseIndex + 1).padStart(2, "0")}</span>
          </div>
          <div class="exercise-stage-main">
            <div class="exercise-head">
              <div class="exercise-title">
                <span>${complete ? "已完成" : "当前动作"}</span>
                <strong>${exercise.name}</strong>
                <small class="exercise-prescription">${exercise.sets}</small>
              </div>
              <div class="exercise-head-actions">
                ${guide.hasSpecificGuide ? `<button type="button" class="tutorial-link" data-open-tutorial>看教学</button>` : ""}
                <label class="exercise-check exercise-check-card">
                  <input type="checkbox" data-workout-id="${workout.id}" data-exercise-name="${exercise.name}" ${complete ? "checked" : ""}>
                  <span>${complete ? "已完成" : "完成"}</span>
                </label>
              </div>
            </div>
            <p class="exercise-note">${exercise.note || ""}</p>
          </div>
        </div>
        <div class="exercise-player-body">
          <div class="exercise-demo ${guide.media ? "has-media" : "is-text-only"}" data-exercise-demo>
            ${guide.media ? `
              <img src="${guide.media.src}" alt="${guide.media.alt}" width="180" height="180" loading="lazy" data-exercise-media>
              ${guide.media.attributionUrl
                ? `<a href="${guide.media.attributionUrl}" target="_blank" rel="noopener noreferrer">${guide.media.attribution}</a>`
                : `<span class="exercise-media-credit">${guide.media.attribution}</span>`}
              ${guide.media.approximate ? `<span class="exercise-media-kind">相似动作示范</span>` : ""}
            ` : `
              <div class="exercise-demo-placeholder" aria-label="当前为文字指导模式">
                <span>${String(activeExerciseIndex + 1).padStart(2, "0")}</span>
                <strong>${guide.name}</strong>
                <small>跟随文字提示练习</small>
              </div>
            `}
            <div class="exercise-demo-meta">
              ${(exercise.equipment
                  ? `<span>优先器械：${equipmentLabel}</span><button type="button" class="tutorial-link tutorial-jump" data-equipment-target="${equipmentTarget}">${equipmentJumpLabel}</button>`
                  : `<span>徒手动作</span>`)}
            </div>
          </div>
          <div class="exercise-guide-panel">
            <div class="muscle-summary">
              <div><span>主要练这里</span><strong>${guide.target}</strong></div>
              <div><span>顺便练到</span><strong>${guide.secondary.map((muscle) => `<span class="muscle-term">${muscle}</span>`).join(" · ")}</strong></div>
            </div>
            <div class="exercise-memory-cue"><span>${guide.media ? "看图记" : "动作要点"}</span><strong>${guide.memoryCue}</strong></div>
            <div class="guide-tabs" role="tablist" aria-label="动作指导分类">
              ${[
                ["steps", "怎么做"],
                ["breathing", "怎么呼吸"],
                ["mistakes", "别这样"],
                ["alternative", "轻松版"],
              ].map(([key, label]) => `<button type="button" role="tab" aria-selected="${activeGuideTab === key}" tabindex="${activeGuideTab === key ? "0" : "-1"}" class="${activeGuideTab === key ? "is-active" : ""}" data-guide-tab="${key}">${label}</button>`).join("")}
            </div>
            <div class="guide-tab-content" role="tabpanel" tabindex="0">
              ${activeGuideTab === "steps" ? `<ol>${guide.steps.map((item) => `<li>${item}</li>`).join("")}</ol>` : ""}
              ${activeGuideTab === "breathing" ? `<div class="guide-callout"><span>跟着节奏来</span><strong>${guide.breathing}</strong></div>` : ""}
              ${activeGuideTab === "mistakes" ? `<ul>${guide.mistakes.map((item) => `<li>${item}</li>`).join("")}</ul>` : ""}
              ${activeGuideTab === "alternative" ? `<div class="guide-callout guide-callout-soft"><span>今天轻松一点</span><strong>${guide.alternative}</strong></div>` : ""}
            </div>
          </div>
        </div>
        ${exercise.timerSegments ? `
          <div class="exercise-timer" data-exercise-timer aria-live="off" aria-label="有氧倒计时，含低速热身和放松">
            <div class="exercise-timer-summary">
              <div class="exercise-timer-phase">
                <div class="exercise-timer-heading"><strong data-exercise-timer-phase>热身</strong><span data-exercise-timer-state>未开始</span></div>
                <p data-exercise-stage-remaining></p>
              </div>
              <div class="exercise-timer-time"><span>总剩余</span><strong data-exercise-seconds>${formatExerciseTime(getExerciseTimerRemaining(exercise))}</strong></div>
            </div>
            <ol class="exercise-timer-stages" aria-label="有氧三个阶段">
              ${exercise.timerSegments.map((segment, index) => `<li data-exercise-stage="${index}"><span>${["热身", "正式有氧", "放松"][index]}</span><small>${segment.durationSeconds / 60} 分钟</small></li>`).join("")}
            </ol>
            <div class="exercise-timer-controls">
              <button type="button" class="step-nav-button step-nav-button-primary" data-exercise-timer-toggle>开始</button>
              <button type="button" class="step-nav-button" data-exercise-timer-reset>重置</button>
              <button type="button" class="exercise-timer-sound" data-exercise-timer-sound aria-pressed="false">声音提醒：关</button>
            </div>
            <p class="exercise-timer-sound-note" data-exercise-timer-sound-note role="status"></p>
            <span class="exercise-timer-announcement" data-exercise-timer-status role="status" aria-live="polite" aria-atomic="true"></span>
          </div>
        ` : ""}
      </article>

      <div class="stepper-footer">
        <button type="button" class="step-nav-button" data-step-direction="prev" ${activeExerciseIndex === 0 ? "disabled" : ""}>上一动作</button>
        <span>${nextExercise ? `接下来 · ${nextExercise.name}` : "已到最后一项，完成后勾选打卡"}</span>
        <button type="button" class="step-nav-button step-nav-button-primary" data-step-direction="next" ${activeExerciseIndex === totalExercises - 1 ? "disabled" : ""}>下一动作</button>
      </div>
    </div>
  `;

  bindWorkoutInteractions();
  updateExerciseTimerDisplay();
}

function bindWorkoutInteractions() {
  bindEquipmentJumpButtons(elements.exerciseList);
  elements.exerciseList.querySelector("[data-exercise-timer-toggle]")?.addEventListener("click", toggleExerciseTimer);
  elements.exerciseList.querySelector("[data-exercise-timer-sound]")?.addEventListener("click", toggleExerciseTimerSound);
  elements.exerciseList.querySelector("[data-exercise-timer-reset]")?.addEventListener("click", () => {
    cancelExerciseTimer();
    updateExerciseTimerDisplay();
  });

  elements.exerciseList.querySelector("[data-open-tutorial]")?.addEventListener("click", openTutorialSheet);

  elements.exerciseList.querySelectorAll("input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const workout = getActiveWorkout();
      const wasComplete = workout ? isWorkoutComplete(workout) : false;
      const lastIndex = workout ? workout.exercises.length - 1 : 0;
      const shouldAdvance = checkbox.checked && activeExerciseIndex < lastIndex;
      cancelExerciseTimer();
      setExerciseCompleted(checkbox.dataset.workoutId, checkbox.dataset.exerciseName, checkbox.checked);
      renderWeeklyPlan();
      if (workout && isWorkoutComplete(workout)) {
        cancelRestTimer();
        renderWorkout();
        promptPostWorkoutStretch(workout, wasComplete);
      }
      else if (shouldAdvance && state.goal === "fatLoss") {
        activeExerciseIndex += 1;
        activeGuideTab = "steps";
        stepMotion = "forward";
        renderWorkout();
      }
      else if (shouldAdvance) startRestTimer(activeExerciseIndex + 1);
      else renderWorkout();
    });
  });

  elements.exerciseList.querySelectorAll("[data-step-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const nextIndex = Number(button.dataset.stepIndex);
      if (nextIndex !== activeExerciseIndex) cancelExerciseTimer();
      stepMotion = nextIndex >= activeExerciseIndex ? "forward" : "back";
      activeExerciseIndex = nextIndex;
      activeGuideTab = "steps";
      renderWorkout();
      scrollActiveExerciseIntoView();
    });
  });

  elements.exerciseList.querySelectorAll("[data-step-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      const workout = getActiveWorkout();
      if (!workout) return;
      cancelExerciseTimer();
      const lastIndex = workout.exercises.length - 1;
      if (button.dataset.stepDirection === "prev") {
        stepMotion = "back";
        activeExerciseIndex = Math.max(0, activeExerciseIndex - 1);
      } else {
        stepMotion = "forward";
        activeExerciseIndex = window.ExerciseGuides.getNextExerciseIndex(activeExerciseIndex, workout.exercises.length);
      }
      activeGuideTab = "steps";
      renderWorkout();
      scrollActiveExerciseIntoView();
    });
  });

  const guideTabs = Array.from(elements.exerciseList.querySelectorAll("[data-guide-tab]"));
  guideTabs.forEach((button, index) => {
    button.addEventListener("click", () => {
      activeGuideTab = button.dataset.guideTab;
      renderWorkout();
    });
    button.addEventListener("keydown", (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      const nextTab = guideTabs[(index + offset + guideTabs.length) % guideTabs.length];
      activeGuideTab = nextTab.dataset.guideTab;
      renderWorkout();
      elements.exerciseList.querySelector(`[data-guide-tab="${activeGuideTab}"]`)?.focus();
    });
  });

  const media = elements.exerciseList.querySelector("[data-exercise-media]");
  media?.addEventListener("error", () => {
    const demo = elements.exerciseList.querySelector("[data-exercise-demo]");
    if (demo) demo.innerHTML = '<div class="exercise-demo-placeholder"><strong>示范加载失败</strong><small>请继续按文字步骤完成动作</small></div>';
  }, { once: true });

}

function scrollActiveExerciseIntoView() {
  requestAnimationFrame(() => {
    const stage = elements.exerciseList.querySelector(".exercise-stage");
    if (!stage || window.innerWidth > 480) return;
    stage.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  });
}

function bindRestInteractions() {
  elements.exerciseList.querySelectorAll("[data-rest-adjust]").forEach((button) => {
    button.addEventListener("click", () => adjustActiveRest(Number(button.dataset.restAdjust)));
  });
  elements.exerciseList.querySelector("[data-rest-skip]")?.addEventListener("click", finishRestTimer);
}

function renderEquipmentGuide() {
  const order = state.goal === "fatLoss"
    ? ["treadmill", "bike", "cable", "dumbbell"]
    : ["treadmill", "elliptical", "bike", "cable", "smith", "bench", "dumbbell"];
  elements.equipmentGrid.innerHTML = order.map((key, index) => {
    const item = equipmentLibrary[key];
    return `
      <article class="equipment-card" id="equipment-${key}" data-carousel-slide role="group" aria-roledescription="幻灯片" aria-label="${index + 1} / ${order.length} · ${item.name}">
        <header class="equipment-head">
          <h3>${item.name}</h3>
          <span class="stretch-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        </header>
        <img class="equipment-image" src="${item.image}" alt="${item.name}" loading="lazy" decoding="async">
        <div class="equipment-content">
          <p class="equipment-purpose">${item.useFor.slice(0, 2).join(" · ")}</p>
          <div class="stretch-memory-cue"><span>要点</span><strong>${item.standard}</strong></div>
          <details class="stretch-slide-details">
            <summary>使用说明</summary>
            <p>${item.simple}</p>
            <div class="equipment-tags">
              ${item.useFor.map((entry) => `<span class="pill">${entry}</span>`).join("")}
            </div>
          </details>
        </div>
      </article>
    `;
  }).join("");
  setupGuideCarousel(elements.equipmentGrid, elements.equipmentNavigation);
}

function bindEquipmentJumpButtons(scope = document) {
  scope.querySelectorAll("[data-equipment-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(`#equipment-${button.dataset.equipmentTarget}`);
      if (!target) return;
      returnScrollY = window.scrollY;
      setActiveModule("equipment", { scrollToTop: false });
      const carousel = guideCarousels.get(elements.equipmentGrid);
      const index = carousel?.slides.indexOf(target) ?? -1;
      if (index >= 0) goToGuideSlide(elements.equipmentGrid, index, { instant: true });
      updateBackToWorkoutButton();
      document.querySelectorAll(".equipment-card").forEach((card) => card.classList.remove("is-highlighted"));
      target.classList.add("is-highlighted");
      window.setTimeout(() => {
        target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      }, 80);
      setTimeout(() => target.classList.remove("is-highlighted"), 2200);
    });
  });
}

function setActiveModule(moduleName, options = {}) {
  if (!["training", "equipment", "stretch"].includes(moduleName)) return;
  if (!moduleName || activeModule === moduleName) {
    if (options.scrollToTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  activeModule = moduleName;
  if (moduleName === "stretch") renderStretchPage();
  elements.appModules.forEach((module) => {
    const isActive = module.dataset.module === moduleName;
    module.classList.toggle("is-active", isActive);
    module.hidden = !isActive;
  });

  elements.moduleButtons.forEach((button) => {
    const isActive = button.dataset.moduleTarget === moduleName;
    button.classList.toggle("is-active", isActive);
    if (isActive) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  syncGuideCarouselLayouts();
  syncStretchVideoPlayback();
  updateBackToTopButton();
  if (options.scrollToTop !== false) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function bindScrollTargetButtons(scope = document) {
  scope.querySelectorAll("[data-scroll-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.querySelector(button.dataset.scrollTarget);
      if (!target) return;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });
}

function updateBackToWorkoutButton() {
  if (!elements.backToWorkoutButton) return;
  elements.backToWorkoutButton.classList.toggle("is-visible", returnScrollY !== null);
}

function updateBackToTopButton() {
  if (!elements.backToTopButton) return;
  elements.backToTopButton.classList.toggle("is-visible", window.scrollY > 360);
}

function syncStateFromInputs() {
  state.heightCm = elements.heightCm.value ? Number(elements.heightCm.value) : null;
  state.weightKg = elements.weightKg.value ? Number(elements.weightKg.value) : null;
  state.workStartTime = elements.workStartTime.value;
  state.workEndTime = elements.workEndTime.value;
  state.goal = elements.goal.value;
}

function rerenderAll() {
  if (![3, 4, 5].includes(state.trainDaysPerWeek)) {
    state.trainDaysPerWeek = DEFAULT_TRAIN_DAYS_PER_WEEK;
  }
  renderOverview();
  renderProfileCalendar();
  renderFrequencyTabs();
  renderWeeklyPlan();
  renderWorkout();
  renderEquipmentGuide();
  renderStretchPage();
  renderTrainingNotes();
}

function attachEvents() {
  [
    elements.heightCm,
    elements.weightKg,
    elements.workStartTime,
    elements.workEndTime,
    elements.goal,
  ].forEach((element) => {
    element.addEventListener("input", () => {
      syncStateFromInputs();
      rerenderAll();
    });
    element.addEventListener("change", () => {
      syncStateFromInputs();
      rerenderAll();
    });
  });

  elements.frequencyTabs.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.trainDaysPerWeek = Number(button.dataset.frequency);
      activeDayId = "";
      resetExerciseStepper();
      rerenderAll();
    });
  });

  if (elements.goalTabs) {
    elements.goalTabs.querySelectorAll("[data-goal]").forEach((button) => {
      button.addEventListener("click", () => {
        state.goal = button.dataset.goal;
        activeDayId = "";
        resetExerciseStepper();
        rerenderAll();
      });
    });
  }

  if (elements.resetButton) {
    elements.resetButton.addEventListener("click", () => {
      state = { ...defaultState };
      activeDayId = "";
      resetExerciseStepper();
      populateInputs();
      rerenderAll();
    });
  }

  elements.moduleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      returnScrollY = null;
      setActiveModule(button.dataset.moduleTarget);
      updateBackToWorkoutButton();
    });
  });

  bindEquipmentJumpButtons(document);
  bindScrollTargetButtons(document);

  elements.checkinButton.addEventListener("click", finishActiveWorkout);
  elements.stretchOpenButton?.addEventListener("click", () => openStretchModal());
  elements.stretchModalBackdrop?.addEventListener("click", closeStretchModal);
  elements.stretchModalClose?.addEventListener("click", closeStretchModal);
  elements.stretchModalDone?.addEventListener("click", closeStretchModal);
  bindStretchCarousel();
  window.addEventListener("resize", syncGuideCarouselLayouts);
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.addEventListener?.("change", syncStretchVideoPlayback);
  document.addEventListener("visibilitychange", syncStretchVideoPlayback);
  elements.stretchChangeDay?.addEventListener("click", () => setActiveModule("training"));

  if (elements.backToWorkoutButton) {
    elements.backToWorkoutButton.addEventListener("click", () => {
      setActiveModule("training", { scrollToTop: false });
      const fallbackTarget = document.querySelector(".workout-panel");
      const top = returnScrollY ?? (fallbackTarget ? fallbackTarget.offsetTop - 18 : 0);
      returnScrollY = null;
      updateBackToWorkoutButton();
      window.setTimeout(() => {
        window.scrollTo({ top, behavior: "smooth" });
      }, 60);
    });
  }

  if (elements.backToTopButton) {
    elements.backToTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (elements.bmiOpenButton) {
    elements.bmiOpenButton.addEventListener("click", openBmiModal);
  }

  if (elements.aiObserveButton) {
    elements.aiObserveButton.addEventListener("click", openAiModal);
  }

  if (elements.noteAddButton) {
    elements.noteAddButton.addEventListener("click", () => {
      setNoteFormOpen(elements.noteForm?.hidden !== false);
    });
  }

  if (elements.noteCancelButton) {
    elements.noteCancelButton.addEventListener("click", () => {
      if (elements.noteInput) elements.noteInput.value = "";
      setNoteFormOpen(false);
    });
  }

  if (elements.noteForm) {
    elements.noteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      saveTrainingNote();
    });
  }

  if (elements.aiQuestionForm) {
    elements.aiQuestionForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitAiCoachQuestion();
    });
  }

  if (elements.aiAskButton) {
    elements.aiAskButton.addEventListener("click", (event) => {
      event.preventDefault();
      submitAiCoachQuestion();
    });
  }

  if (elements.aiQuickPrompts) {
    elements.aiQuickPrompts.querySelectorAll("[data-ai-prompt]").forEach((button) => {
      button.addEventListener("click", () => {
        askAiCoach(button.dataset.aiPrompt || button.textContent || "");
      });
    });
  }

  if (elements.bmiModalBackdrop) {
    elements.bmiModalBackdrop.addEventListener("click", closeBmiModal);
  }

  if (elements.bmiModalClose) {
    elements.bmiModalClose.addEventListener("click", closeBmiModal);
  }

  if (elements.aiModalBackdrop) {
    elements.aiModalBackdrop.addEventListener("click", closeAiModal);
  }

  if (elements.aiModalClose) {
    elements.aiModalClose.addEventListener("click", closeAiModal);
  }

  if (elements.tutorialSheetBackdrop) {
    elements.tutorialSheetBackdrop.addEventListener("click", closeTutorialSheet);
  }

  if (elements.tutorialSheetClose) {
    elements.tutorialSheetClose.addEventListener("click", closeTutorialSheet);
  }

  if (elements.tutorialSheetContinue) {
    elements.tutorialSheetContinue.addEventListener("click", closeTutorialSheet);
  }

  if (elements.tutorialSheetImage) {
    elements.tutorialSheetImage.addEventListener("error", () => {
      elements.tutorialSheetFigure.hidden = true;
      elements.tutorialSheetMediaFallback.hidden = false;
    });
  }

  bindTutorialSheetDrag();

  [elements.bmiHeightInput, elements.bmiWeightInput].forEach((input) => {
    if (!input) return;
    input.addEventListener("input", renderBmiModalPreview);
  });

  if (elements.bmiModalApply) {
    elements.bmiModalApply.addEventListener("click", () => {
      state.heightCm = elements.bmiHeightInput.value ? Number(elements.bmiHeightInput.value) : null;
      state.weightKg = elements.bmiWeightInput.value ? Number(elements.bmiWeightInput.value) : null;
      populateInputs();
      rerenderAll();
      closeBmiModal();
    });
  }

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeBmiModal();
      closeAiModal();
      closeTutorialSheet();
      closeStretchModal();
    }
    keepFocusInsideModal(event);
  });

  elements.weeklyPlan?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      movePlanCarousel(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      movePlanCarousel(1);
    }
  });

  window.addEventListener("scroll", updateBackToTopButton, { passive: true });
  window.addEventListener("beforeunload", cancelRestTimer);
}

function initHeroMascot() {
  const mascot = document.querySelector("#heroMascot");
  if (!mascot) return;
  const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  let inView = true;

  function syncPlayback() {
    const paused = !!motionPreference?.matches || !inView || document.hidden;
    mascot.classList.toggle("is-paused", paused);
  }

  if (typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    observer.observe(mascot);
  }
  motionPreference?.addEventListener?.("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);
  syncPlayback();
}

function init() {
  if (!Object.hasOwn(goalConfig, state.goal)) {
    state.goal = defaultState.goal;
  }
  populateInputs();
  syncStateFromInputs();
  attachEvents();
  initHeroMascot();
  rerenderAll();
  updateBackToWorkoutButton();
  updateBackToTopButton();
  updateVersionBadge();
}

async function updateVersionBadge() {
  if (!elements.versionBadge) return;
  elements.versionBadge.textContent = `v${APP_VERSION}`;
  elements.versionBadge.title = `当前版本 v${APP_VERSION}`;
  try {
    const response = await fetch("https://api.github.com/repos/flyyang12-rgb/gym_excise_plus/commits/main", {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return;
    const payload = await response.json();
    const committedAt = payload?.commit?.committer?.date;
    if (!committedAt) return;
    const parts = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(new Date(committedAt));
    const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    const commitTime = `${value.year}.${value.month}.${value.day} ${value.hour}:${value.minute}`;
    const commitSha = payload.sha?.slice(0, 7) || "";
    elements.versionBadge.title = `当前版本 v${APP_VERSION} · 最后提交 ${commitTime} ${commitSha}`.trim();
  } catch {
    // The release version remains visible when GitHub is unavailable or rate-limited.
  }
}

init();
