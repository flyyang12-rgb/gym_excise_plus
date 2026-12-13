(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.TrainingPlan = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const goalConfig = {
    muscleGain: {
      label: "增肌",
      reason: "当前默认以增肌新手节奏安排",
      durationText: "50–70 分钟",
    },
    fatLoss: {
      label: "减脂",
      reason: "每天两个不同的简单动作，最后以跑步或单车有氧为主",
      durationText: "27–43 分钟",
    },
  };

  const equipmentLibrary = {
    treadmill: {
      name: "跑步机",
      image: "images/treadmill.jpg",
      useFor: ["热身快走", "定时慢跑", "训练后慢走", "恢复日有氧"],
      simple: "站上去先别跑，速度调到 4.5 到 6，先走 8 到 10 分钟，走到微微发热就够了。",
      standard: "能说话但有点喘，就是合适强度。",
    },
    elliptical: {
      name: "椭圆机",
      image: "images/elliptical.jpg",
      useFor: ["热身", "恢复日有氧"],
      simple: "双脚踩稳，双手扶住，先匀速踩 8 到 10 分钟，不要一开始就太快。",
      standard: "全程肩膀放松，不耸肩，不弓背。",
    },
    bike: {
      name: "动感单车",
      image: "images/bike.jpg",
      useFor: ["轻阻力热身", "定时匀速骑行", "轻踩放松"],
      simple: "先调整座椅，让踏板最低时膝盖仍微弯。坐姿轻踩 5 分钟，再按当天计划匀速骑行，结束前轻踩 5 分钟。",
      standard: "上身稳定、膝盖朝前，阻力以能顺畅踩动为准，不站起来冲刺。",
    },
    cable: {
      name: "综合训练器",
      image: "images/cable.jpg",
      useFor: ["坐姿器械推胸", "器械支撑举膝", "高位下拉", "坐姿器械伸腿", "绳索直臂下压", "绳索下压"],
      simple: "看到可以拉钢丝绳、可以挂把手的那台大器械，基本就是它。",
      standard: "重量先轻一点，先把动作路线学会。",
    },
    smith: {
      name: "史密斯架",
      image: "images/smith.jpg",
      useFor: ["史密斯深蹲", "史密斯卧推"],
      simple: "它是带固定轨道的杠铃架。新手做深蹲和卧推更稳。",
      standard: "先空杆或轻重量，不要一上来就加片。",
    },
    bench: {
      name: "卧推凳",
      image: "images/bench.jpg",
      useFor: ["哑铃卧推", "哑铃飞鸟", "坐姿推肩"],
      simple: "平的凳子适合卧推和飞鸟，带靠背的适合推肩。",
      standard: "头、背、臀贴住凳子，脚踩稳地面。",
    },
    dumbbell: {
      name: "哑铃区",
      image: "images/dumbbell.jpg",
      useFor: ["卧推", "飞鸟", "划船", "弯举", "侧平举", "推肩"],
      simple: "不会选重量，就拿你能稳稳做 10 次的轻重量。",
      standard: "慢慢举、慢慢放，比乱甩效果更好。",
    },
  };

  const tutorialLinks = {
    "平板卧推": "https://www.xiaohongshu.com/explore/684fd5020000000023013244?xsec_token=ABBEifVAJBlkEWQOYth_9ue8penPYDxvIlGg9UYbLfJWQ=&xsec_source=pc_search&source=web_explore_feed",
    "哑铃卧推": "https://www.xiaohongshu.com/discovery/item/679202130000000029036ca1?source=webshare&xhsshare=pc_web&xsec_token=ABaInPD7dtAZJgqAwYDCkbVzqY6QIs1VZuYM36KETGo_k=&xsec_source=pc_share",
    "绳索下压": "https://www.xiaohongshu.com/discovery/item/6946a2c1000000001d03d823?source=webshare&xhsshare=pc_web&xsec_token=ABVIBRKeSeeFgmGjFfPIV8EeyfzlacCzXKlNajs4etG8E=&xsec_source=pc_share",
    "核心收尾": "https://www.xiaohongshu.com/discovery/item/6868fc5b0000000011003d77?source=webshare&xhsshare=pc_web&xsec_token=AB-jxwVW5NMjX44jVM8oSnWHpIS29GV3CyNjpQ74XbQAM=&xsec_source=pc_share",
    "高位下拉": "https://www.xiaohongshu.com/discovery/item/694f169b000000001e023f3a?source=webshare&xhsshare=pc_web&xsec_token=ABVdf03TJ0VOyFfwsXUyLuLjE2Du8hQjoyV2XXl4ciNWw=&xsec_source=pc_share",
    "单臂哑铃划船": "https://www.xiaohongshu.com/discovery/item/68dd273d0000000007039e65?source=webshare&xhsshare=pc_web&xsec_token=ABDahkb7-hS6y-N-tSJdG-Q3LgQs7HX3Hoyc-Hlx1U4vM=&xsec_source=pc_share",
    "哑铃弯举": "https://www.xiaohongshu.com/discovery/item/68b05bf6000000001d00a317?source=webshare&xhsshare=pc_web&xsec_token=AByE-pqPmbHxJqEYe9ikDyWdlmWgRXYCK1Eu2SywEY0RM=&xsec_source=pc_share",
    "史密斯深蹲": "https://www.xiaohongshu.com/discovery/item/69b7fd9e0000000023015451?source=webshare&xhsshare=pc_web&xsec_token=ABNFQ8AtpwMw5M0RDVNjgmd8okp4kmVG1fxyfhrLltS7c=&xsec_source=pc_share",
    "罗马尼亚硬拉": "https://www.xiaohongshu.com/discovery/item/68ff6461000000000700e4b4?source=webshare&xhsshare=pc_web&xsec_token=ABnv2ymzwIkKlibNru8ESguuKfb6sec0201ZOU2VTlYSI=&xsec_source=pc_share",
    "箭步蹲": "https://www.xiaohongshu.com/discovery/item/687cf1100000000010011f86?source=webshare&xhsshare=pc_web&xsec_token=ABgZnxcMEx0Up474FafHoDZak9FfMRGHE-jIMF1CC0ns4=&xsec_source=pc_share",
    "哑铃推肩": "https://www.xiaohongshu.com/discovery/item/67680d9f00000000130187b1?source=webshare&xhsshare=pc_web&xsec_token=ABB602x13GKfW3HyzVsTxZPvVgRlPPYyZYuJsFh5nasb8=&xsec_source=pc_share",
    "侧平举": "https://www.xiaohongshu.com/discovery/item/6982c06c000000000b011d0a?source=webshare&xhsshare=pc_web&xsec_token=ABuJV8nbc9R2NKYf0dK-s9_F01eN4Cj9ijvTdwYcIGJAY=&xsec_source=pc_share",
    "俯身飞鸟": "https://www.xiaohongshu.com/discovery/item/697831b5000000002103c7d8?source=webshare&xhsshare=pc_web&xsec_token=ABQFHAX7O0_H-ldx3YRpHP6Ipxg7YE998IMhyf8AfAUkk=&xsec_source=pc_share",
    "二头或三头补强": "https://www.xiaohongshu.com/discovery/item/69d36e5100000000230043e8?source=webshare&xhsshare=pc_web&xsec_token=ABMbvFRFQjX6AImgfXH8wXgTJuMzut1trj8SFBNqGVrxM=&xsec_source=pc_share",
    "哑铃杯式深蹲": "https://www.xiaohongshu.com/discovery/item/684ecd9a000000002301ef1a?source=webshare&xhsshare=pc_web&xsec_token=ABmbalpfjo24GQCfIeZPmhHrs1AaAExfTegqP4OffhUYg=&xsec_source=pc_share",
    "单车冲刺": "https://www.xiaohongshu.com/discovery/item/6945fec9000000001e0306e0?source=webshare&xhsshare=pc_web&xsec_token=ABj9-m5O9RFUfCz673bU-5YRJorJhWOsO8To0HPhPbtmc=&xsec_source=pc_share",
  };

  const planTemplates = {
    3: [
      { day: "周一", type: "train", key: "push" },
      { day: "周三", type: "train", key: "pull" },
      { day: "周五", type: "train", key: "legs" },
      { day: "周日", type: "recovery", key: "recovery" },
    ],
    4: [
      { day: "周一", type: "train", key: "push" },
      { day: "周二", type: "train", key: "pull" },
      { day: "周四", type: "train", key: "legs" },
      { day: "周六", type: "train", key: "shoulder" },
      { day: "周日", type: "recovery", key: "recovery" },
    ],
    5: [
      { day: "周一", type: "train", key: "push" },
      { day: "周二", type: "train", key: "pull" },
      { day: "周三", type: "train", key: "legs" },
      { day: "周五", type: "train", key: "shoulder" },
      { day: "周六", type: "train", key: "fullbody" },
      { day: "周日", type: "recovery", key: "recovery" },
    ],
  };

  const fatLossPlanTemplates = {
    3: [
      { day: "周一", type: "train", key: "matFlow1" },
      { day: "周三", type: "train", key: "matFlow2" },
      { day: "周五", type: "train", key: "matFlow3" },
      { day: "周日", type: "recovery", key: "matRecovery" },
    ],
    4: [
      { day: "周一", type: "train", key: "matFlow1" },
      { day: "周二", type: "train", key: "matFlow2" },
      { day: "周四", type: "train", key: "matFlow3" },
      { day: "周六", type: "train", key: "matFlow4" },
      { day: "周日", type: "recovery", key: "matRecovery" },
    ],
    5: [
      { day: "周一", type: "train", key: "matFlow1" },
      { day: "周二", type: "train", key: "matFlow2" },
      { day: "周三", type: "train", key: "matFlow3" },
      { day: "周五", type: "train", key: "matFlow4" },
      { day: "周六", type: "train", key: "matFlow5" },
      { day: "周日", type: "recovery", key: "matRecovery" },
    ],
  };

  // 保留 matFlow* 键和原来的周安排，使已有计划 ID 不变。
  const fatLossExercisePairs = [
    [
    { name: "徒手浅蹲", sets: "热身 1 分钟 · 6–8 次", phase: "warmup", durationSeconds: 60, note: "不拿重量，只蹲一点；做完后轻松踏步，不做到腿酸。", stance: "双脚与肩同宽，脚掌完整踩地。", grip: "双手向前伸；需要时轻扶稳固支撑。", firstMove: "臀部稍向后，只做小幅下蹲，再踩稳站直。" },
    { name: "站姿提踵", sets: "热身 1 分钟 · 8–10 次", phase: "warmup", durationSeconds: 60, note: "双手扶稳，双脚一起缓慢踮起、落下，不追求酸胀。", stance: "双脚与髋同宽站在平地，膝盖微弯，不站台阶。", grip: "双手轻扶墙面或稳固扶手，不拿哑铃。", firstMove: "两侧脚跟一起缓慢抬起，停一下，再轻轻落回地面。" },
    ],
    [
      { name: "哑铃弯举", sets: "轻重量 · 2 组 × 10 次", phase: "strength", durationSeconds: 240, equipment: "dumbbell", note: "先选能稳稳做完的轻哑铃；组间休息 60–90 秒，不甩动身体。", stance: "双脚站稳，手肘贴近身体两侧。", grip: "双手各握一只轻哑铃，手腕保持直。", firstMove: "只弯曲手肘把哑铃举起，再缓慢放下。" },
      { name: "绳索下压", sets: "轻重量 · 2 组 × 10 次", phase: "strength", durationSeconds: 240, equipment: "cable", note: "用轻配重，手肘固定；组间休息 60–90 秒，不压到手肘锁死。", stance: "面向综合训练器站稳，手肘夹在身体两侧。", grip: "双手握住上方滑轮的下压把手。", firstMove: "把手从胸前向下压，再慢慢回到起点。" },
    ],
    [
      { name: "坐姿器械推胸", sets: "轻重量 · 2 组 × 10 次", phase: "strength", durationSeconds: 240, equipment: "cable", note: "调整座椅，让把手在胸旁；轻配重，组间休息 60–90 秒。", stance: "坐稳贴住靠垫，双脚踩地。", grip: "握住向前推的把手，不用夹胸臂。", firstMove: "把手向前推，再缓慢收回，身体不离开靠垫。" },
      { name: "坐姿高位下拉", sets: "轻重量 · 2 组 × 10 次", phase: "strength", durationSeconds: 240, equipment: "cable", note: "面向器材坐稳，横杆拉到胸前；轻配重，组间休息 60–90 秒。", stance: "面向立柱和配重片坐稳，压腿垫固定大腿，双脚踩地。", grip: "双手略宽于肩握住横杆，肩膀放松。", firstMove: "手肘向下带动横杆到锁骨下方，再缓慢送回。" },
    ],
    [
      { name: "坐姿器械伸腿", sets: "轻重量 · 2 组 × 10 次", phase: "strength", durationSeconds: 240, equipment: "cable", note: "用综合训练器的伸腿位置，配重选轻；组间休息 60–90 秒。", stance: "坐稳贴住靠垫，膝关节与伸腿转轴对齐，滚垫在小腿下端。", grip: "双手扶稳座椅侧边。", firstMove: "缓慢伸直小腿，不锁死膝盖，再慢慢放回。" },
      { name: "站姿屈膝", sets: "轻活动 1 分钟 · 每侧 6–8 次", phase: "warmup", durationSeconds: 60, note: "扶稳，不加重量；脚跟向后抬一点即可，不踢得很高。", stance: "站在稳固支撑旁，身体直立。", grip: "双手轻扶稳固支撑。", firstMove: "一侧脚跟向臀部方向抬起，再放回地面，左右换边。" },
    ],
    [
      { name: "站姿侧屈", sets: "轻活动 1 分钟 · 每侧 4–6 次", phase: "warmup", durationSeconds: 60, note: "不拿哑铃，只轻轻侧弯再回正，不停留在最大幅度。", stance: "双脚与髋同宽，膝盖微弯，骨盆保持稳定。", grip: "一手轻放头侧，另一手自然下垂，不拉扯头部。", firstMove: "上身向一侧小幅侧弯，再回正，左右交替。" },
      { name: "扶稳踝绕环", sets: "轻活动 1 分钟 · 每侧每方向 4–6 圈", phase: "warmup", durationSeconds: 60, note: "扶稳，不加重量；只转脚踝，膝盖和身体不跟着转。", stance: "站在稳固支撑旁，一只脚稍微抬离地面。", grip: "双手扶稳支撑，另一脚踩稳。", firstMove: "脚踝缓慢画小圈，顺、逆时针各做几圈，再换脚。" },
    ],
  ];

  function createFatLossCardio(equipment, minutes, recovery = false, light = false) {
    const isBike = equipment === "bike";
    const name = isBike ? "动感单车匀速骑行" : recovery ? "跑步机快走" : "跑步机慢跑";
    const activity = isBike ? (light ? "轻松骑" : "匀速骑") : recovery ? "轻松走" : "慢跑";
    const warmup = isBike ? "轻踩热身" : "慢走热身";
    const cooldown = isBike ? "轻踩放松" : "慢走放松";
    return {
      name, sets: `${minutes + 10} 分钟`, durationSeconds: (minutes + 10) * 60, phase: "cardio", equipment,
      note: `热身 5 分钟 → ${activity} ${minutes} 分钟 → 放松 5 分钟。`,
      timerSegments: [
        { label: warmup, durationSeconds: 300 },
        { label: activity, durationSeconds: minutes * 60 },
        { label: cooldown, durationSeconds: 300 },
      ],
      stance: isBike ? "坐稳，踏板最低时膝盖仍微弯，膝盖朝前。" : "站上跑步机后夹好安全夹，身体直立，不趴扶手。",
      grip: isBike ? "双手轻扶车把，肩膀放松。" : "双手自然摆动，调速时短暂扶稳。",
      firstMove: isBike ? "从轻阻力慢踩开始，逐渐加快到能说完整句子的强度。" : recovery ? "从慢走开始，保持轻松走路的速度。" : "先慢走 5 分钟，再逐渐调到舒服的慢跑速度；吃力就改快走。",
    };
  }

  function createFatLossWorkout(pairIndex, equipment, minutes, light = false) {
    const equipmentName = equipmentLibrary[equipment].name;
    const pair = fatLossExercisePairs[pairIndex];
    const totalMinutes = pair.reduce((sum, exercise) => sum + exercise.durationSeconds / 60, minutes + 10);
    return {
      title: light ? "单车轻松骑" : equipment === "bike" ? "动感单车有氧" : "跑步机有氧",
      focus: ["臀腿、心肺", "手臂、心肺", "胸背、心肺", "腿部、心肺", "轻活动、心肺"][pairIndex],
      duration: `约 ${totalMinutes} 分钟`,
      warmupTitle: "两个简单动作 → 最后定时有氧",
      warmupText: "开始前先轻松踏步活动身体。每天两个动作不重复，徒手或用轻配重，不练到疲劳；最后按时间跑步或骑车。",
      tags: [light ? "轻活动" : "两个简单动作", equipmentName],
      exercises: [
        ...pair,
        createFatLossCardio(equipment, minutes, false, light),
      ],
    };
  }

  const fatLossWorkouts = {
    matFlow1: createFatLossWorkout(0, "treadmill", 20),
    matFlow2: createFatLossWorkout(1, "bike", 20),
    matFlow3: createFatLossWorkout(2, "treadmill", 25),
    matFlow4: createFatLossWorkout(3, "bike", 20),
    matFlow5: createFatLossWorkout(4, "bike", 15, true),
    matRecovery: {
      title: "恢复日",
      focus: "轻活动、放松",
      duration: "约 20 分钟 · 可休息",
      warmupTitle: "慢走 5 分钟 → 轻松走 10 分钟 → 降速 5 分钟",
      warmupText: "轻松走路，疲劳时直接休息。",
      tags: ["跑步机", "可休息"],
      exercises: [createFatLossCardio("treadmill", 10, true)],
    },
  };

  const workoutLibrary = {
    push: {
      title: "胸 + 三头",
      focus: "胸部、肱三头肌",
      duration: "约 60 分钟",
      warmupTitle: "热身先做：跑步机快走 8–10 分钟",
      warmupText: "胸日先把身体热起来，再活动肩关节和手肘。完全不会热身时，就先走跑步机。",
      tags: ["卧推凳", "综合训练器", "哑铃"],
      exercises: [
        {
          name: "平板卧推",
          sets: "4 组 × 8–10 次",
          note: "不会自由杠就先用史密斯卧推，更稳。",
          equipment: "bench",
          extraEquipment: "smith",
          stance: "人躺在卧推凳上，眼睛大概在杠铃正下方，双脚踩稳地面。",
          grip: "双手比肩稍宽握住杠或哑铃，手腕别往后折。",
          firstMove: "先把杠从架子上推出，慢慢下放到胸前，再往上推回去。",
        },
        {
          name: "哑铃卧推",
          sets: "3 组 × 10 次",
          note: "去哑铃区拿一对轻重量哑铃，先把动作做稳。",
          equipment: "dumbbell",
          extraEquipment: "bench",
          stance: "坐在卧推凳前端，哑铃先放大腿上，再顺势躺下。",
          grip: "双手各握一只哑铃，掌心朝脚方向或略微相对。",
          firstMove: "哑铃先放胸旁边，再一起往上推到手快伸直的位置。",
        },
        {
          name: "哑铃飞鸟",
          sets: "3 组 × 12 次",
          note: "用两只 5 kg 哑铃，在平卧推凳上做飞鸟。手肘微弯，慢慢打开，再合回胸口上方。",
          equipment: "dumbbell",
          extraEquipment: "bench",
          stance: "仰躺在平卧推凳上，双脚踩稳地面，肩胛保持稳定。",
          grip: "双手各握一只 5 kg 哑铃，掌心相对，手肘保持微弯。",
          firstMove: "从胸口上方沿弧线向两侧打开，再沿原路合拢；保持手肘角度，不做成卧推。",
        },
        {
          name: "绳索下压",
          sets: "3 组 × 12 次",
          note: "主要练手臂后侧，手肘尽量别乱动。",
          equipment: "cable",
          stance: "站在综合训练器前，身体微微前倾，手肘夹在身体两侧。",
          grip: "双手握住下压把手或绳索，手腕保持稳。",
          firstMove: "从胸口附近开始，往下压到手快伸直，再慢慢回到起点。",
        },
        {
          name: "器械支撑举膝",
          sets: "2 组 × 8–10 次",
          note: "双手握两侧把手撑起身体，再慢慢抬膝；下半身动，上身稳住。",
          equipment: "cable",
          stance: "站在两侧把手之间，确认把手稳固；撑起后让双脚自然离地。",
          grip: "双手分别握稳左右把手，肩膀远离耳朵，手臂稳定支撑。",
          firstMove: "屈膝把双腿缓慢抬向腹部，再控制着放下，不甩腿。",
        },
      ],
    },
    pull: {
      title: "背 + 二头",
      focus: "背部、肱二头肌",
      duration: "约 60 分钟",
      warmupTitle: "热身先做：椭圆机或跑步机 8–10 分钟",
      warmupText: "背日热身后，再活动肩关节，先让肩膀和背部醒过来。",
      tags: ["综合训练器", "哑铃"],
      exercises: [
        {
          name: "高位下拉",
          sets: "4 组 × 8–10 次",
          note: "面向综合训练器坐稳，握住上方横杆，拉向锁骨下方，只做胸前下拉。",
          equipment: "cable",
          stance: "面向器材的立柱和配重片坐稳，按器材标识调整座椅和压腿垫，双脚踩地，胸口打开。",
          grip: "双手比肩略宽握住上方横杆，横杆保持在头部前方。",
          firstMove: "先沉肩，再把横杆拉到锁骨下方，回去时慢慢送到手臂接近伸直。",
        },
        {
          name: "绳索直臂下压",
          sets: "3 组 × 12 次",
          note: "把直杆或绳索接到上方滑轮，站在器械前完成，占地更小。",
          equipment: "cable",
          stance: "面向器械退半步，双脚与肩同宽，膝盖微屈，身体轻微前倾。",
          grip: "双手与肩同宽握直杆或绳索，手臂接近伸直，肘部保留一点弯曲。",
          firstMove: "固定肘部角度，用背部把手柄从胸前沿弧线压到大腿前侧。",
        },
        {
          name: "单臂哑铃划船",
          sets: "3 组 × 10 次",
          note: "一只手扶凳子，一只手拉哑铃，左右各做。",
          equipment: "dumbbell",
          extraEquipment: "bench",
          stance: "一只手一只膝盖撑凳子，另一只脚踩地保持稳定。",
          grip: "另一只手握住哑铃，手臂自然下垂。",
          firstMove: "从下方把哑铃往腰侧拉，不是往肩膀拉。",
        },
        {
          name: "哑铃弯举",
          sets: "3 组 × 12 次",
          note: "站着举哑铃，别甩身体借力。",
          equipment: "dumbbell",
          stance: "站直，脚与肩差不多宽，手臂贴近身体两侧。",
          grip: "双手握哑铃，掌心朝前或略朝里。",
          firstMove: "从手臂自然下垂开始，弯曲手肘把哑铃举起来。",
        },
      ],
    },
    legs: {
      title: "腿 + 核心",
      focus: "大腿、臀部、核心",
      duration: "约 65 分钟",
      warmupTitle: "热身先做：单车或跑步机 8–10 分钟",
      warmupText: "腿日先把下肢热起来，再活动髋、膝、踝。",
      tags: ["史密斯架", "哑铃", "卧推凳"],
      exercises: [
        {
          name: "史密斯深蹲",
          sets: "4 组 × 8–10 次",
          note: "先空杆试动作，感觉稳了再慢慢加。",
          equipment: "smith",
          stance: "站在杠下，双脚比肩略宽，脚尖微微朝外。",
          grip: "双手握住杠，放在肩膀两侧外一点的位置。",
          firstMove: "先把杠解锁，屁股往后坐再往下蹲，起身时脚踩地站起来。",
        },
        {
          name: "罗马尼亚硬拉",
          sets: "3 组 × 10 次",
          note: "重点感觉大腿后侧被拉伸。",
          equipment: "dumbbell",
          stance: "站直，双脚与胯差不多宽。",
          grip: "双手各握一只哑铃，放在大腿前侧。",
          firstMove: "屁股先往后推，哑铃顺着腿往下滑，再站起来。",
        },
        {
          name: "箭步蹲",
          sets: "3 组 × 10 次",
          note: "完全不会时先徒手做，再拿轻哑铃。",
          equipment: "dumbbell",
          stance: "一只脚往前跨大一点，前后站开。",
          grip: "进阶时双手各拿一只轻哑铃，初学可先空手。",
          firstMove: "身体直着往下，不是往前扑，前腿踩稳再站回去。",
        },
        {
          name: "器械支撑举膝",
          sets: "3 组 × 8–10 次",
          note: "双手握两侧把手撑起身体，再慢慢抬膝；下半身动，上身稳住。",
          equipment: "cable",
          stance: "站在两侧把手之间，确认把手稳固；撑起后让双脚自然离地。",
          grip: "双手分别握稳左右把手，肩膀远离耳朵，手臂稳定支撑。",
          firstMove: "屈膝把双腿缓慢抬向腹部，再控制着放下，不甩腿。",
        },
      ],
    },
    shoulder: {
      title: "肩 + 全身补强",
      focus: "肩部、上肢补强",
      duration: "约 55 分钟",
      warmupTitle: "热身先做：跑步机或椭圆机 8 分钟 + 肩绕环",
      warmupText: "肩日一定先活动肩关节，不然很容易别扭。",
      tags: ["哑铃", "综合训练器"],
      exercises: [
        {
          name: "哑铃推肩",
          sets: "4 组 × 8–10 次",
          note: "坐在靠背凳上做更稳。",
          equipment: "bench",
          extraEquipment: "dumbbell",
          stance: "坐在有靠背的凳子上，背贴住靠背，脚踩稳。",
          grip: "双手各握一只哑铃，放在肩膀两侧。",
          firstMove: "从肩旁把哑铃往上推，快伸直时停住，再慢慢放下。",
        },
        {
          name: "侧平举",
          sets: "3 组 × 12 次",
          note: "拿轻哑铃，不要甩。",
          equipment: "dumbbell",
          stance: "站直，双脚自然打开，身体别晃。",
          grip: "双手各拿轻哑铃，手臂自然下垂。",
          firstMove: "把手臂往身体两侧抬到接近肩高，再慢慢放下。",
        },
        {
          name: "单臂扶凳反向飞鸟",
          sets: "每侧 3 组 × 12 次",
          note: "一手扶稳平凳，另一手用轻哑铃练肩后侧；两侧分别完成。",
          equipment: "bench",
          extraEquipment: "dumbbell",
          stance: "站在稳固平凳旁，双脚错步踩稳，从髋部前倾，空手扶住凳面，背部保持自然。",
          grip: "另一手握轻哑铃，手臂自然垂下，手肘略微弯曲。",
          firstMove: "持铃手向侧方缓慢打开，再慢慢放下；身体不扭转，做完换边。",
        },
        {
          name: "哑铃弯举",
          sets: "2–3 组 × 10–12 次",
          note: "用轻哑铃收尾，手肘贴近身体，不甩动借力；想多练三头可换成绳索下压。",
          equipment: "dumbbell",
          stance: "站稳，双脚与髋同宽，手臂自然垂在身体两侧。",
          grip: "双手各握一只轻哑铃，掌心朝前，手腕保持直。",
          firstMove: "固定手肘，只弯曲前臂把哑铃举到胸前，再缓慢放下。",
        },
      ],
    },
    fullbody: {
      title: "全身循环补强",
      focus: "全身、心肺、动作熟练度",
      duration: "约 50 分钟",
      warmupTitle: "热身先做：单车 8 分钟",
      warmupText: "第五练不追重量，主要让全身都动起来。",
      tags: ["哑铃", "单车", "综合训练器"],
      exercises: [
        {
          name: "哑铃杯式深蹲",
          sets: "3 组 × 12 次",
          note: "双手抱一个哑铃放胸前。",
          equipment: "dumbbell",
          stance: "双脚比肩略宽站稳。",
          grip: "双手抱住一个哑铃一端，贴近胸前。",
          firstMove: "屁股往后坐再下蹲，站起时脚踩稳地面。",
        },
        {
          name: "坐姿器械推胸",
          sets: "3 组 × 10–12 次",
          note: "用综合训练器的推胸位置，先调轻配重。",
          equipment: "cable",
          stance: "坐稳贴住靠垫，双脚踩地，把手与胸部同高。",
          grip: "双手握住向前推的把手，不用夹胸臂。",
          firstMove: "把手向前推，再缓慢收回，身体不离开靠垫。",
        },
        {
          name: "高位下拉",
          sets: "3 组 × 10 次",
          note: "面向综合训练器，继续用上方横杆，只做胸前下拉。",
          equipment: "cable",
          stance: "面向器材坐稳，按器材标识调整座椅和压腿垫，双脚踩地，胸口打开。",
          grip: "双手略宽握住横杆，横杆始终位于头部前方。",
          firstMove: "先沉肩，再把横杆拉到锁骨下方。",
        },
        {
          name: "单车冲刺",
          sets: "6 轮 × 30 秒",
          note: "30 秒快踩，60 秒慢踩。",
          equipment: "bike",
          stance: "坐稳，脚踩好踏板。",
          grip: "双手扶住把手，身体别晃。",
          firstMove: "先慢踩 1 分钟，再开始第一轮快踩。",
        },
      ],
    },
    recovery: {
      title: "恢复日",
      focus: "轻有氧、拉伸、放松",
      duration: "约 30–40 分钟",
      warmupTitle: "恢复日就不用上强度",
      warmupText: "今天重点是轻松活动，不是把自己练累。",
      tags: ["跑步机", "椭圆机", "单车"],
      exercises: [
        {
          name: "跑步机快走",
          sets: "15–20 分钟",
          note: "速度不用快，重点是让身体发热。",
          equipment: "treadmill",
          stance: "站稳，两脚自然走路就行。",
          grip: "刚开始可轻扶把手，适应后尽量自然摆臂。",
          firstMove: "先从慢速开始，再调到舒服的快走速度。",
        },
        {
          name: "单车",
          sets: "10–15 分钟",
          note: "低阻力轻松踩，给腿放松一下，不用追速度。",
          equipment: "bike",
          extraEquipment: "elliptical",
          stance: "坐稳，踏板最低时膝盖仍微弯，上身保持放松。",
          grip: "双手轻扶车把，肩膀放松。",
          firstMove: "先低阻力慢踩，找到顺畅节奏，再按时间完成。",
        },
        {
          name: "全身拉伸",
          sets: "8–10 分钟",
          note: "胸、背、髋、腿后侧都放松一下。",
          stance: "找空地站稳或坐稳。",
          grip: "不需要器械。",
          firstMove: "每个部位拉到有感觉就停住，保持呼吸。",
        },
      ],
    },
  };


  return {
    goalConfig,
    equipmentLibrary,
    tutorialLinks,
    planTemplates,
    fatLossPlanTemplates,
    fatLossWorkouts,
    workoutLibrary,
  };
});
