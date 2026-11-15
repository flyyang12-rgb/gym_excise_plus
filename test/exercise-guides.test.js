const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");

const {
  adjustRestDuration,
  getRemainingRestSeconds,
  getExerciseGuide,
  getNextExerciseIndex,
  normalizeExerciseName,
} = require("../exercise-guides.js");

test("adjusts rest duration in 15 second steps within safe bounds", () => {
  assert.equal(adjustRestDuration(60, -15), 45);
  assert.equal(adjustRestDuration(15, -15), 15);
  assert.equal(adjustRestDuration(180, 15), 180);
});

test("derives remaining rest time from an absolute end timestamp", () => {
  assert.equal(getRemainingRestSeconds(70_000, 10_000), 60);
  assert.equal(getRemainingRestSeconds(10_001, 10_000), 1);
  assert.equal(getRemainingRestSeconds(9_999, 10_000), 0);
});

test("normalizes combined workout labels to one primary exercise", () => {
  assert.equal(normalizeExerciseName("卷腹 / 平板支撑"), "器械支撑举膝");
  assert.equal(normalizeExerciseName("核心收尾"), "器械支撑举膝");
  assert.equal(normalizeExerciseName("坐姿器械卷腹"), "器械支撑举膝");
  assert.equal(normalizeExerciseName("俯卧撑或器械推胸"), "坐姿器械推胸");
  assert.equal(normalizeExerciseName("二头或三头补强"), "哑铃弯举");
  assert.equal(normalizeExerciseName("椭圆机或单车"), "单车");
});

test("maps common strength exercises to verified dataset media", () => {
  const expected = {
    "单臂哑铃划船": "0292-C0MA9bC.gif",
    "侧平举": "0334-DsgkuIt.gif",
    "俯身飞鸟": "0383-EAs3xL9.gif",
    "哑铃弯举": "0294-NbVPDMW.gif",
    "哑铃卧推": "0289-SpYC0Kp.gif",
    "平板卧推": "0025-EIeI8Vf.gif",
    "绳索下压": "0201-3ZflifB.gif",
    "哑铃推肩": "0405-znQUdHY.gif",
    "平板支撑交替抬手": "3699-yRpV5TC.gif",
    "单车冲刺": "2138-H1PESYI.gif",
    "弓步蹲": "3470-kMzUs9Y.gif",
    "箭步蹲": "0336-RRWFUcw.gif",
    "夹胸 / 飞鸟": "0308-yz9nUhF.gif",
    "哑铃飞鸟": "0308-yz9nUhF.gif",
  };
  Object.entries(expected).forEach(([name, file]) => {
    assert.match(getExerciseGuide({ name }, { mediaEnabled: true }).media.src, new RegExp(`${file}$`));
  });
});

test("returns a complete fallback guide for an unmatched exercise", () => {
  const guide = getExerciseGuide({ name: "自定义动作", note: "保持稳定。" }, { mediaEnabled: true });
  assert.equal(guide.hasSpecificGuide, false);
  assert.equal(guide.media, null);
  assert.ok(guide.steps.length >= 3);
  assert.ok(guide.mistakes.length >= 2);
  assert.ok(guide.alternative);
});

test("supported one-arm reverse fly shows the matching rear-shoulder demonstration", () => {
  const guide = getExerciseGuide({ name: "单臂扶凳反向飞鸟" }, { mediaEnabled: true });
  assert.equal(guide.hasSpecificGuide, true);
  assert.equal(guide.target, "肩后束");
  assert.equal(guide.media.src, "exercise-media/0359-e25F58f.gif");
  assert.match(guide.steps.join(""), /扶住凳面/);
  assert.match(guide.mistakes.join(""), /耸肩/);
});

test("standard push-up has its own instruction and never shows the kneeling demonstration", () => {
  const guide = getExerciseGuide({ name: "标准俯卧撑" }, { mediaEnabled: true });
  assert.equal(guide.name, "标准俯卧撑");
  assert.equal(guide.hasSpecificGuide, true);
  assert.equal(guide.media, null);
  assert.match(guide.steps.join(""), /脚尖踩地/);
  assert.match(guide.alternative, /固定、稳固的高台/);
  assert.match(guide.mistakes.join(""), /疼痛/);
  assert.equal(getExerciseGuide({ name: "俯卧撑或器械推胸" }).name, "坐姿器械推胸");
});

test("supported knee raise uses a local GIF showing the legs lifting", () => {
  const guide = getExerciseGuide({ name: "器械支撑举膝" }, { mediaEnabled: true });
  assert.equal(guide.hasSpecificGuide, true);
  assert.equal(guide.media.src, "exercise-media/0826-ZNgOYQU.gif");
  assert.equal(guide.media.approximate, true);
  const gif = fs.readFileSync(path.join(__dirname, "..", guide.media.src));
  assert.equal(gif.subarray(0, 6).toString(), "GIF89a");
  assert.equal(gif.readUInt16LE(6), 180);
  assert.equal(gif.readUInt16LE(8), 180);
  assert.match(guide.steps.join(""), /双脚自然离地/);
  assert.match(guide.steps.join(""), /屈膝让双腿缓慢向腹部抬起/);
  assert.doesNotMatch(guide.steps.join(""), /仰卧|撑地|跪/);
});

test("keeps licensed media disabled until the feature flag is enabled", () => {
  const disabled = getExerciseGuide({ name: "登山跑" }, { mediaEnabled: false });
  const enabled = getExerciseGuide({ name: "登山跑" }, { mediaEnabled: true });
  assert.equal(disabled.media, null);
  assert.match(enabled.media.src, /0630-RJgzwny\.gif$/);
  assert.equal(enabled.media.attribution, "© Gym visual");
});

test("marks near-match media as an approximate demonstration", () => {
  const guide = getExerciseGuide({ name: "猫牛式" }, { mediaEnabled: true });
  assert.match(guide.media.src, /1363-JbC2iaV\.gif$/);
  assert.equal(guide.media.approximate, true);
});

test("does not wrap to the first exercise after the final exercise", () => {
  assert.equal(getNextExerciseIndex(0, 4), 1);
  assert.equal(getNextExerciseIndex(3, 4), 3);
});
