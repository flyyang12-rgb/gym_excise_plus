const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { getWorkoutStretches, getAllStretches, getWarmups, getWorkoutWarmups, getHoldSeconds } = require("../stretch-guide.js");

const workout = (...names) => ({ exercises: names.map((name) => ({ name })) });

test("reviewed no-floor GIFs stay matched to their provenance and Thursday warmups differ from stretches", () => {
  const warmups = getWorkoutWarmups({ key: "legs" }, { mediaEnabled: true });
  const stretches = getWorkoutStretches({ key: "legs" }, { mediaEnabled: true });
  assert.equal(new Set([...warmups, ...stretches].map(item => item.media.src)).size, 6);
  for (const [filename, items, key] of [
    ["warmup-media-sources.json", getWarmups({ mediaEnabled: true }), "warmupId"],
    ["stretch-media-sources.json", getAllStretches({ mediaEnabled: true }), "stretchId"],
  ]) {
    const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "exercise-media", filename)));
    for (const item of items) {
      assert.doesNotMatch(item.media.src, /1564-tFGKm99|1548-xGgAGPm|1585-0mB6wHO|1271-Uto7l43|3672-fNGumX0/);
      const source = manifest.assets.find(asset => asset[key] === item.id);
      assert.equal(path.basename(item.media.src), source.gif);
      assert.equal(item.title, source.title);
      const gif = fs.readFileSync(path.join(__dirname, "..", item.media.src));
      assert.equal(createHash("sha256").update(gif).digest("hex"), source.gifSha256);
      assert.equal(gif.readUInt16LE(6), 180);
      assert.equal(gif.readUInt16LE(8), 180);
    }
  }
});

test("general warmups label suitable training areas and keep their media and data separate from daily stretches", () => {
  const items = getWarmups({ mediaEnabled: true });
  assert.deepEqual(items.map(item => item.title), ["动态扩胸", "轻哑铃肩外旋", "徒手小幅蹲起", "站姿提踵", "扶稳踝绕环", "站姿弓箭转体", "手腕绕环", "站姿单腿屈膝", "站姿侧抬腿", "站姿骨盆前后倾"]);
  assert.deepEqual(items[0].suitableFor, ["练胸前", "练肩前"]);
  assert.deepEqual(items[1].suitableFor, ["练胸前", "练背前", "练肩前"]);
  for (const item of items) {
    assert.match(fs.readFileSync(path.join(__dirname, "..", item.media.src)).subarray(0, 6).toString(), /^GIF8[79]a$/);
    assert.equal(fs.readFileSync(path.join(__dirname, "..", item.media.poster)).readUInt16BE(0), 0xffd8);
    assert.match(item.media.attribution, /Gym visual/);
    assert.match(item.media.sourceUrl, /MrZaKaRiA\/exercises-dataset\/blob\/main\/videos\//);
  }
  const legs = items.filter(item => item.suitableFor.includes("练腿前"));
  assert.equal(legs.length, 6);
  assert.ok(legs.every(item => item.repetitions && item.steps.length === 3 && item.avoid));
  assert.ok(items.every(item => item.tempo && item.breathing));
  assert.equal(legs[0].media.approximate, true);
  assert.match(legs[0].media.note, /小幅/);
  assert.equal(items[1].media.type, undefined);
  assert.match(items[1].media.src, /^exercise-media\/0864-x306lCW\.gif$/);
  assert.ok(getWarmups().every(item => item.media === null));
  assert.ok(getWorkoutStretches({ key: "push" }).every(item => !items.some(warmup => warmup.id === item.id)));
  items[0].suitableFor.push("changed"); items[0].steps[0] = "changed"; items[0].media.src = "changed";
  const again = getWarmups({ mediaEnabled: true });
  assert.deepEqual(again[0].suitableFor, ["练胸前", "练肩前"]);
  assert.notEqual(again[0].steps[0], "changed"); assert.notEqual(again[0].media.src, "changed");
});

test("warmups select the current day's regions, skip recovery and return independent data", () => {
  assert.deepEqual(getWorkoutWarmups({ key: "push" }).map(item => item.id), ["chest-opening", "shoulder-rotation", "wrist-circles"]);
  assert.deepEqual(getWorkoutWarmups({ key: "pull" }).map(item => item.id), ["standing-archer", "shoulder-rotation", "wrist-circles"]);
  assert.deepEqual(getWorkoutWarmups({ key: "legs" }).map(item => item.id), ["leg-squat", "hip-abduction", "calf-raise"]);
  assert.deepEqual(getWorkoutWarmups({ key: "legs", type: "recovery" }), []);
  assert.deepEqual(getWorkoutWarmups({ key: "toString" }), []);
  assert.deepEqual(getWorkoutWarmups(), []);
  const items = getWorkoutWarmups({ key: "legs" }, { mediaEnabled: true });
  items[0].steps[0] = "changed"; items[0].media.src = "changed";
  assert.notEqual(getWorkoutWarmups({ key: "legs" }, { mediaEnabled: true })[0].steps[0], "changed");
  assert.notEqual(getWorkoutWarmups({ key: "legs" }, { mediaEnabled: true })[0].media.src, "changed");
});

test("full-body days select three upper and lower body stretches without accumulating every region", () => {
  const items = getWorkoutStretches({ key: "fullbody", ...workout("标准俯卧撑", "哑铃卧推", "单臂哑铃划船", "高脚杯深蹲", "动感单车匀速骑行") });
  assert.deepEqual(items.map((item) => item.id), ["chest", "back", "quads"]);
  assert.equal(getHoldSeconds(items), 120);
  assert.ok(items.every((item) => item.seconds === 30 && item.steps.length === 3 && item.avoid));
});

test("all twelve stretches have distinct local demonstrations, reduced-motion posters and source credits", () => {
  const items = getAllStretches({ mediaEnabled: true });
  assert.equal(items.length, 12);
  assert.equal(new Set(items.map((item) => item.media.src)).size, 12);
  for (const item of items) {
    assert.match(item.media.src, /^exercise-media\/.+\.gif$/);
    const gif = fs.readFileSync(path.join(__dirname, "..", item.media.src));
    const poster = fs.readFileSync(path.join(__dirname, "..", item.media.poster));
    assert.match(gif.subarray(0, 6).toString(), /^GIF8[79]a$/);
    assert.equal(poster.readUInt16BE(0), 0xffd8);
    if (["quads", "hamstrings", "chestFront", "hipFlexor"].includes(item.id)) {
      assert.match(item.media.attribution, /原创动作示意/);
      assert.ok(fs.existsSync(path.join(__dirname, "..", item.media.sourceUrl.split("#")[0])));
      assert.match(item.media.attributionUrl, /^https:\/\//);
    } else {
      assert.match(item.media.attribution, /Gym visual/);
      assert.match(item.media.sourceUrl, /^https:\/\/github\.com\/MrZaKaRiA\/exercises-dataset\/blob\/main\/videos\//);
    }
  }
});

test("stretches need no floor or mat, with standing leg stretches and a seated glute stretch", () => {
  const items = getAllStretches({ mediaEnabled: true });
  assert.doesNotMatch(items.map(item => [item.title, item.cue, ...item.steps].join(" ")).join(" "), /躺|侧卧|仰卧|俯卧|跪|瑜伽垫|防滑垫/);
  const back = items.find(item => item.id === "back");
  const quads = items.find(item => item.id === "quads");
  assert.match(back.steps[0], /站稳/);
  assert.equal(back.media.src, "exercise-media/1365-GSDioYu.gif");
  assert.match(quads.steps[0], /固定扶手/);
  assert.equal(quads.media.src, "exercise-media/standing-quads-motion-v2.gif");
  assert.ok(items.every(item => !/1346-f38OEuO|0613-BWnJR72|1564-tFGKm99|1548-xGgAGPm|1585-0mB6wHO|1271-Uto7l43/.test(item.media.src)));
  assert.deepEqual(items.filter(item => ["hamstrings", "glutes"].includes(item.id)).map(item => item.title), ["站姿勾脚拉腿后侧", "坐姿搭腿拉臀"]);
});

test("stretch media stays off by default and enabled media cannot mutate future results", () => {
  assert.ok(getAllStretches().every((item) => item.media === null));
  assert.ok(getWorkoutStretches(workout("标准俯卧撑"), { mediaEnabled: false }).every((item) => item.media === null));
  const item = getAllStretches({ mediaEnabled: true })[0];
  item.media.src = "changed";
  item.steps[0] = "changed";
  assert.notEqual(getAllStretches({ mediaEnabled: true })[0].media.src, "changed");
  assert.notEqual(getAllStretches({ mediaEnabled: true })[0].steps[0], "changed");
});

test("stretches use only the exercises in the selected workout without changing its plan", () => {
  const day = workout("跑步机快走");
  const original = JSON.stringify(day);
  assert.deepEqual(getWorkoutStretches(day).map((item) => item.id), ["hamstrings", "calves"]);
  assert.equal(JSON.stringify(day), original);
  assert.deepEqual(getWorkoutStretches(workout("标准俯卧撑")).map((item) => item.id), ["chest", "shoulder"]);
});

test("planned movements match their own regions while recovery days have no stretch prescription", () => {
  assert.deepEqual(getWorkoutStretches(workout("俯身飞鸟")).map((item) => item.id), ["shoulder"]);
  assert.deepEqual(getWorkoutStretches(workout("单臂扶凳反向飞鸟")).map((item) => item.id), ["shoulder"]);
  assert.deepEqual(getWorkoutStretches(workout("夹胸 / 飞鸟")).map((item) => item.id), ["chest", "shoulder"]);
  assert.equal(getWorkoutStretches(workout("全身拉伸")).length, 3);
  assert.deepEqual(getWorkoutStretches(workout("臀腿拉伸")).map((item) => item.id), ["hamstrings"]);
  assert.deepEqual(getWorkoutStretches({ type: "recovery", ...workout("跑步机快走", "全身拉伸") }), []);
});

test("new arm and glute stretches have bilateral holds and unknown plans still return at most three matches", () => {
  const push = getWorkoutStretches({ key: "push" });
  assert.deepEqual(push.map((item) => item.id), ["chest", "triceps", "shoulder"]);
  assert.equal(getHoldSeconds(push), 150);
  const legs = getWorkoutStretches({ key: "legs" });
  assert.deepEqual(legs.map((item) => item.id), ["quads", "hamstrings", "glutes"]);
  assert.equal(getHoldSeconds(legs), 180);
  const fallback = getWorkoutStretches({ key: "new-plan", ...workout("卧推", "下拉", "绳索下压", "深蹲", "跑步机快走") });
  assert.equal(fallback.length, 3);
  assert.equal(new Set(fallback.map((item) => item.id)).size, 3);
  assert.deepEqual(getWorkoutStretches({ key: "toString", ...workout("未知动作") }), []);
});

test("unmatched workouts return no invented target and returned instructions are isolated", () => {
  assert.deepEqual(getWorkoutStretches(), []);
  assert.deepEqual(getWorkoutStretches(workout("未知动作")), []);
  assert.equal(getHoldSeconds(), 0);
  const items = getWorkoutStretches(workout("标准俯卧撑"));
  items[0].steps[0] = "changed";
  items[0].title = "changed";
  const next = getWorkoutStretches(workout("标准俯卧撑"));
  assert.notEqual(next[0].steps[0], "changed");
  assert.notEqual(next[0].title, "changed");
});

test("warmups and stretches stay standing or seated and never ask for floor contact", () => {
  const floorCues = /仰卧|平躺|躺下|俯卧|侧卧|趴着|趴地|跪姿|跪地|四点跪|撑地|垫上|瑜伽垫|地面撑|贴垫/;
  const groups = [
    ...getWarmups().map(item => [`热身：${item.title}`, item]),
    ...getAllStretches().map(item => [`拉伸：${item.title}`, item]),
  ];
  for (const [label, item] of groups) {
    // avoid 里的“不要跪地”等否定提醒属于安全说明，不算要求触地。
    const text = [item.title, item.cue, item.memoryCue, ...item.steps].join(" ");
    assert.doesNotMatch(text, floorCues, `${label} 不应要求触地姿势`);
  }
  const planned = [
    ...["push", "pull", "legs", "shoulder", "fullbody", "matFlow1", "matFlow2", "matFlow3", "matFlow4", "matFlow5"]
      .flatMap(key => getWorkoutWarmups({ key })),
    ...["push", "pull", "legs", "shoulder", "fullbody", "matFlow1", "matFlow2", "matFlow3", "matFlow4", "matFlow5"]
      .flatMap(key => getWorkoutStretches({ key })),
  ];
  for (const item of planned) {
    assert.ok(item, "每个训练日都应配齐热身或拉伸");
    assert.doesNotMatch([item.title, item.cue, item.memoryCue, ...item.steps].join(" "), floorCues);
  }
});
