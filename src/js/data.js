/*
 * 《荒岛求生 365 天》数值与内容配置（垂直切片 v0.1）
 * 浏览器里挂到 window.GAME_DATA；Node 里通过 module.exports 导出。
 * 仅放数据，不放规则逻辑。
 */
(function (root) {
  "use strict";

  const DATA = {
    meta: {
      title: "荒岛求生 365 天",
      version: "1.0.0-365",
      saveVersion: 4,
      saveKey: "island365_slice_save_v1",
      customSurvivorKey: "island365_custom_survivor_v1",
      sliceDays: 14,
      // 完整版目标：365 天四季；垂直切片测试入口仍可用 goalDay:14 复现。
      runDays: 365,
      fullRunDays: 365,
      startupDays: 14,
      automationStartDay: 15,
      stageDays: 10,
      daysPerSeason: 91,
      apPerDay: 3,
      rawFoodSickness: 0.20,
      nightRaidChance: 0.04,
      raidFireChanceMult: 0.5,
      raidThreatTier: "B",
      raidDamageByShelter: { 0: 28, 1: 18 },
      driftChance: 0.06,
      startingWood: 2,
      startingFruit: 2,
      startingPreservedPool: ["cannedMeat", "cannedFish", "ration"],
      startingStress: 20,
      startingProtein: 50,
      startingFat: 50,
      stressDailyRelief: 5,
      fireRelief: 5,
      proteinDecay: 8,
      fatDecay: 6,
      sleepHeal: { tent: 5, pelt: 2, shelter: 2 },
      huntGate: 0.55,
      skinChance: 0.70,
      abilityGrowth: 0.005,
      abilityGrowthCap: 0.15,
      inventoryBase: 24,
      inventoryWarehouseBonus: 24,
      fieldDressingHeal: 12,
      randomEventMinDay: 2,
      randomEventChance: 0.42
    },

    // 切片只固定在一个落地季内完成 14 天；完整版按 91 天推进四季。
    // 冬季按设计不作为落地季，待完整版再接入。
    seasons: {
      spring: {
        id: "spring", name: "春", label: "春季",
        gather: 0.60, herbChance: 0.30, trapChance: 0.40,
        sickChance: 0.03, malnourishedSickPenalty: 0.02, waterNeed: 1,
        desc: "春寒未退：采摘基础较低，采药附带率中等，每夜有 3% 概率春寒侵体。"
      },
      summer: {
        id: "summer", name: "夏", label: "夏季",
        gather: 0.65, herbChance: 0.20, trapChance: 0.40,
        sickChance: 0, malnourishedSickPenalty: 0, waterNeed: 2,
        desc: "暑气渐盛：采摘成功率更高，但采药附带率较低；本季没有春寒侵体。"
      },
      autumn: {
        id: "autumn", name: "秋", label: "秋季",
        gather: 0.65, herbChance: 0.35, trapChance: 0.40,
        sickChance: 0, malnourishedSickPenalty: 0, waterNeed: 1,
        desc: "秋收时节：采摘与采药都更容易；本季没有春寒侵体。"
      },
      winter: {
        id: "winter", name: "冬", label: "冬季",
        gather: 0.48, herbChance: 0.20, trapChance: 0.25,
        sickChance: 0.02, malnourishedSickPenalty: 0.02, waterNeed: 1, cold: true,
        desc: "鲸眠月：果实与草药变少，夜晚需要火、居所或皮毯保暖；屿民不取鲸骨。"
      }
    },
    seasonPool: ["spring", "summer", "autumn"],
    seasonOrder: ["spring", "summer", "autumn", "winter"],

    // 天气/环境状态；完整年度运行按季节从池中抽取。
    weather: {
      clear: { id: "clear", name: "晴", icon: "star", desc: "海面和营地都无遮拦，适合采集与建造。", gatherMult: 1, fishBonus: 0, waterBonus: 0 },
      rain: { id: "rain", name: "阴雨", icon: "water", desc: "细雨不停，集水与植物生长更好；晾晒和生火稍难。", gatherMult: 0.95, fishBonus: 0.02, waterBonus: 1 },
      storm: { id: "storm", name: "暴雨", icon: "warning", desc: "海面翻涌，采集和钓鱼变难，设施有受损风险。", gatherMult: 0.88, fishBonus: -0.08, waterBonus: 1, damageRisk: 0.18 },
      fog: { id: "fog", name: "大雾", icon: "map", desc: "视野很差，海上活动受限；搜查反而容易发现痕迹。", gatherMult: 0.95, fishBonus: -0.05, waterBonus: 0, searchBonus: 0.08 },
      drought: { id: "drought", name: "干旱", icon: "stress", desc: "连续晴热，集雨与溪谷水量下降。", gatherMult: 0.95, fishBonus: 0, waterBonus: -1 },
      coldwave: { id: "coldwave", name: "寒潮", icon: "stress", desc: "鲸眠月的冷风压低体温，火、居所和皮毯变得更重要。", gatherMult: 0.9, fishBonus: -0.03, waterBonus: 0, cold: 1 },
      typhoon: { id: "typhoon", name: "台风", icon: "warning", desc: "狂风卷过岛屿，项目与设施容易受损，风暴后常能捡到残骸。", gatherMult: 0.8, fishBonus: -0.15, waterBonus: 1, damageRisk: 0.4 },
      fishrun: { id: "fishrun", name: "鱼汛", icon: "fish", desc: "鱼群进入近海，钓鱼成功率提高。", gatherMult: 1, fishBonus: 0.1, waterBonus: 0 },
      redtide: { id: "redtide", name: "赤潮", icon: "fish", desc: "海水泛红，鱼获减少，生食风险更高。", gatherMult: 0.9, fishBonus: -0.12, waterBonus: 0 }
    },
    weatherPool: {
      spring: ["clear", "clear", "rain", "rain", "fog", "storm"],
      summer: ["clear", "clear", "drought", "rain", "storm", "typhoon", "redtide", "fishrun"],
      autumn: ["clear", "clear", "rain", "fog", "fishrun", "storm"],
      winter: ["clear", "coldwave", "coldwave", "fog", "storm", "typhoon"]
    },

    // 结局名录：第 365 天由已完成的救援路线决定；出身尾声按出身追加。
    endings: {
      rescue: {
        "E-R1": { id: "E-R1", name: "归潮号", title: "归潮号", icon: "map", text: "雾散潮回，归潮号沿旧航线驶来。你和岛的一年被潮水带回世界。" },
        "E-R2": { id: "E-R2", name: "灯塔之约", title: "听潮台的光", icon: "fire", text: "听潮台灯火穿透风暴。接收方由你的出身与故事决定，远方的船鸣笛回应。" },
        "E-R3": { id: "E-R3", name: "鲸歌引航", title: "鲸歌引航", icon: "paw", text: "屿民唱着鲸歌，带你穿过潮门，在归潮号航道上汇合。" },
        "E-R4": { id: "E-R4", name: "新舟", title: "新舟过潮门", icon: "craft", text: "旧龙骨、鲸骨和新绳结拼成的小舟驶出潮门，船头指向归墟海之外。" },
        "E-R5": { id: "E-R5", name: "潮下归航", title: "潮下归航", icon: "fish", text: "铁鲸浮出海面；岛的秘密和你的名字一起离开归墟海。" }
      },
      origin: {
        soldier: "旧军号留在听潮台；你带回的不是战功，而是能证明自己还活着的那串呼号。",
        hunter: "白角站在崖上看着你离开；群岛的猎手记住了你的名字。",
        doctor: "潮谷的孩子不再发热；白帆号或归潮号上多了一位来自荒岛的医生。",
        fisher: "你终于知道那声海底低鸣来自哪里；鱼群在你的故事里游了一年。",
        stonecutter: "听潮台最后一枚石楔被敲紧；后来的人会用你的刻痕辨认风向。",
        farmer: "潮谷的田第一次越过冬天；你带走一小袋种子，也留下了一年的收成。",
        explorer: "海图上多了一条只有你走过的航线；别人叫它“归墟线”。",
        butcher: "鲸落回到海里；你没有浪费岛给你的每一份食物，包括它最后的温柔。"
      },
      death: {
        "饥饿": "日志最后写着今天的口粮；岛依然继续潮起潮落。",
        "脱水": "水壶空了，潮声还在远处；岛的夏天没有为任何人停下。",
        "疾病": "你的药方停在一半；潮谷或旧站里的那页病历被留下。",
        "野兽袭击": "你追到了兽径尽头；这一次，野兽也没有退让。",
        "森林反噬": "岛没有恶意，它只是按自己的方式生长；你成了它的一部分。",
        "失温": "鲸眠月的风盖住了最后一堆火；春天来得很晚。",
        "风暴": "你在自己搭起的屋檐下等到了风暴结束，却没能等到它离开。"
      }
    },

    // 营地设施等级：基础建造为 Lv1，之后可用「升级」配方继续强化。
    buildings: {
      shelter: {
        name: "居所", maxLevel: 3,
        levels: {
          0: { raidDamage: 28, sleepHeal: 0, apBonus: 0 },
          1: { raidDamage: 18, sleepHeal: 2, apBonus: 0 },
          2: { raidDamage: 10, sleepHeal: 2, apBonus: 1 },
          3: { raidDamage: 4, sleepHeal: 2, apBonus: 2 }
        }
      },
      warehouse: {
        name: "储物仓库", maxLevel: 2,
        levels: { 0: { capacityBonus: 0 }, 1: { capacityBonus: 24 }, 2: { capacityBonus: 48 } }
      },
      rainCollector: {
        name: "集雨器", maxLevel: 2,
        levels: { 0: { waterPerNight: 0 }, 1: { waterPerNight: 1 }, 2: { waterPerNight: 2 } }
      },
      smokeRack: {
        name: "熏肉架", maxLevel: 2,
        levels: { 0: { smokeDays: 0 }, 1: { smokeDays: 6 }, 2: { smokeDays: 9 } }
      },
      fireStarter: {
        name: "生火装置", maxLevel: 2,
        levels: { 0: {}, 1: {}, 2: { freeFirewood: true } }
      },
      autoNet: {
        name: "自动渔网", maxLevel: 1,
        levels: { 0: { autoFish: 0 }, 1: { autoFish: 8 } }
      },
      garden: {
        name: "菜圃", maxLevel: 1,
        levels: { 0: { autoPlant: 0 }, 1: { autoPlant: 12 } }
      },
      autoCook: {
        name: "自动炊事台", maxLevel: 1,
        levels: { 0: { autoCooking: false }, 1: { autoCooking: true } }
      },
      autoFiber: {
        name: "藤蔓棚", maxLevel: 1,
        levels: { 0: { fiberPerNight: 0 }, 1: { fiberPerNight: 1 } }
      },
      autoStone: {
        name: "采石台", maxLevel: 1,
        levels: { 0: { stonePerNight: 0 }, 1: { stonePerNight: 1 } }
      },
      waterChannel: {
        name: "引水渠", maxLevel: 1,
        levels: { 0: { waterPerNight: 0 }, 1: { waterPerNight: 1 } }
      },
      herbGarden: {
        name: "药圃", maxLevel: 1,
        levels: { 0: { herbPerStage: 0 }, 1: { herbPerStage: 6 } }
      },
      nightBell: {
        name: "夜巡铃", maxLevel: 1,
        levels: { 0: { raidChanceMult: 1, raidDamageMult: 1 }, 1: { raidChanceMult: 0.75, raidDamageMult: 0.75 } }
      },
      researchBench: {
        name: "研究台", maxLevel: 1,
        levels: { 0: { research: false }, 1: { research: true } }
      },
      observationPost: {
        name: "观察哨", maxLevel: 1,
        levels: { 0: {}, 1: { ammoPerStage: 2, ammoScrapCost: 1, warning: true } }
      },
      hunterShed: {
        name: "猎具棚", maxLevel: 1,
        levels: { 0: {}, 1: { ammoPerStage: 4, ammoScrapCost: 2, hideBonus: 1 } }
      },
      pharmacy: {
        name: "简易药房", maxLevel: 1,
        levels: { 0: {}, 1: { autoCure: true } }
      },
      tideNet: {
        name: "潮汐渔网", maxLevel: 1,
        levels: { 0: { dailyFishMin: 0, dailyFishMax: 0 }, 1: { dailyFishMin: 0, dailyFishMax: 3 } }
      },
      stoneWorkshop: {
        name: "石工坊", maxLevel: 1,
        levels: { 0: {}, 1: { autoRepair: true, facilityDamageMult: 0.5 } }
      },
      nursery: {
        name: "育苗棚", maxLevel: 1,
        levels: { 0: {}, 1: { seedPerStage: 2, winterYield: 0.5 } }
      },
      surveyStation: {
        name: "测绘站", maxLevel: 1,
        levels: { 0: {}, 1: { cluePerStage: 1 } }
      },
      smokehouse: {
        name: "熏腌坊", maxLevel: 1,
        levels: { 0: {}, 1: { autoProcess: 2, smokeShelfMult: 1.5 } }
      }
    },

    // 一阶生存自动化（T1）的完成条件；产量从各设施等级数据读取。
    automation: {
      required: [
        { building: "rainCollector", level: 2 },
        { building: "autoNet", level: 1 },
        { building: "garden", level: 1 },
        { building: "autoCook", level: 1 },
        { building: "fireStarter", level: 2 }
      ]
    },

    // 5 条长线项目：每阶段消耗 AP 与材料，完成时写入路线旗标并触发原型事件。
    projects: {
      campAutomation: {
        id: "campAutomation", name: "营地自动化", icon: "fire", line: "生存",
        desc: "把水、火、渔获、菜圃和炊事接成一套真正省心的营地系统。",
        stages: [
          {
            id: "camp1", name: "基础集水与火种", desc: "把集雨器和生火装置升到能自动工作的程度。",
            ap: 1, cost: { wood: 4, stone: 3 },
            requires: { requiresBuildings: { rainCollector: 2, fireStarter: 2 } },
            effects: { flags: { campAutomation1: true } }
          },
          {
            id: "camp2", name: "自动渔网", desc: "把渔网固定在水道里，让潮水替你守网。",
            ap: 1, cost: { wood: 3, stone: 2, fiber: 2 },
            requires: { requiresBuildings: { autoNet: 1 } },
            effects: { flags: { campAutomation2: true } }
          },
          {
            id: "camp3", name: "菜圃与自动炊事", desc: "让菜圃和炊事台接上营地日常。",
            ap: 1, cost: { stone: 2, clay: 2 },
            requires: { requiresBuildings: { garden: 1, autoCook: 1 } },
            effects: { flags: { campAutomation3: true } }
          },
          {
            id: "camp4", name: "接入自动结算", desc: "在自动化阶段把设备接入 10 天结算流程。",
            ap: 1, cost: { scrap: 2, stone: 2 },
            requires: { requiresPhase: "automation" },
            effects: { flags: { projectCampAutomation: true } },
            event: "p_campauto_final"
          }
        ]
      },
      tideBeacon: {
        id: "tideBeacon", name: "听潮信标", icon: "map", line: "救援",
        desc: "修复听潮顶的旧台与电台，把能离开的信号送出去。",
        stages: [
          {
            id: "beacon1", name: "清理听潮台", desc: "清理台基上的碎石和藤蔓，为天线留出位置。",
            ap: 1, cost: { wood: 3, scrap: 2 },
            requires: { requiresTech: ["R1"], requiresLocations: ["peak"] },
            effects: { flags: { beaconPlatform: true } }
          },
          {
            id: "beacon2", name: "架设天线", desc: "用金属零件和线材把天线重新立起来。",
            ap: 1, cost: { scrap: 4, fiber: 2 },
            requires: { requiresTech: ["R2"] },
            effects: { flags: { beaconAntenna: true } }
          },
          {
            id: "beacon3", name: "接续电台", desc: "修复电台电路，让它能接上旧站的电池。",
            ap: 2, cost: { scrap: 6, clay: 2 },
            requires: { requiresTech: ["R2"] },
            effects: { flags: { beaconRadio: true } }
          },
          {
            id: "beacon4", name: "试发信号", desc: "按照潮汐历选一个信号窗口，向海上试发。",
            ap: 1, cost: { scrap: 2 },
            requires: { requiresTech: ["R3"] },
            effects: { flags: { beaconTest: true } }
          },
          {
            id: "beacon5", name: "等候回应", desc: "用信号镜调整方向，等海上传来回应。",
            ap: 1, cost: { fiber: 2 },
            requires: { requiresTech: ["E4"] },
            effects: { flags: { projectTideBeacon: true, signalReady: true } },
            event: "p_beacon_response"
          }
        ]
      },
      newBoat: {
        id: "newBoat", name: "新舟", icon: "craft", line: "救援",
        desc: "用旧船的龙骨、鲸骨、绳结和海图，造一艘能过潮门的舟。",
        stages: [
          {
            id: "boat1", name: "打捞龙骨", desc: "把旧船里还能用的龙骨和木料拆出来。",
            ap: 1, cost: { wood: 6, fiber: 4 },
            requires: { requiresTech: ["R4"] },
            effects: { flags: { boatKeel: true } }
          },
          {
            id: "boat2", name: "修补船壳", desc: "用鲸骨和金属零件补上船壳的裂口。",
            ap: 1, cost: { whaleBone: 2, scrap: 2, wood: 4 },
            requires: { requiresTech: ["N3"] },
            effects: { flags: { boatHull: true } }
          },
          {
            id: "boat3", name: "帆桨与绳结", desc: "用纤维、兽皮与屿民的绳结做出能用的帆桨。",
            ap: 1, cost: { fiber: 6, hide: 2 },
            requires: { requiresTech: ["R5"] },
            effects: { flags: { boatRig: true } }
          },
          {
            id: "boat4", name: "潮门试航", desc: "按照海图选潮位，试一试新舟能否穿过潮门。",
            ap: 2, cost: { whaleBone: 1, scrap: 2 },
            requires: { requiresTech: ["N4"], requiresLocations: ["cave"] },
            effects: { flags: { projectNewBoat: true, boatReady: true } },
            event: "p_newboat_voyage"
          }
        ]
      },
      tidePact: {
        id: "tidePact", name: "潮汐之约", icon: "paw", line: "屿民",
        desc: "从初次接触到共祭听潮台，和屿民立下关于归潮的约定。",
        stages: [
          {
            id: "pact1", name: "初次接触", desc: "先和潮谷的人建立可以继续谈下去的关系。",
            ap: 1, cost: { fiber: 2 },
            requires: { requiresNativeFlags: { contact: true } },
            effects: { flags: { pactContact: true } }
          },
          {
            id: "pact2", name: "试礼与互助", desc: "带上种子和陶土，按潮谷的方式交换一次善意。",
            ap: 1, cost: { clay: 2, seed: 2 },
            requires: { requiresTech: ["N1"], requiresNativeRelationMin: 20 },
            effects: { flags: { pactGift: true } }
          },
          {
            id: "pact3", name: "共祭听潮台", desc: "在听潮台与屿民一起完成一次共祭。",
            ap: 2, cost: { herb: 2, whaleBone: 1, fiber: 2 },
            requires: {
              requiresTech: ["N3"], requiresLocations: ["peak"],
              requiresNativeRelationMin: 40, requiresNativeFlags: { contact: true }
            },
            effects: { nativeFlags: { commune: true }, flags: { pactCommune: true } }
          },
          {
            id: "pact4", name: "归潮之约", desc: "在归潮祭之后，和屿民定下共同面对归潮日的约定。",
            ap: 1, cost: { whaleBone: 1, herb: 2 },
            requires: { requiresTech: ["N5"], requiresNativeRelationMin: 50 },
            effects: { nativeFlags: { alliance: true }, flags: { projectTidePact: true, pactAlliance: true } },
            event: "p_tidepact_final"
          }
        ]
      },
      ironWhale: {
        id: "ironWhale", name: "铁鲸", icon: "fish", line: "隐藏",
        desc: "跟着鱼群、铜牌和海底钟声，找到并唤醒潮门下的铁鲸。",
        stages: [
          {
            id: "whale1", name: "低鸣与鱼群异常", desc: "记录鱼群和海底低鸣，确认铁鲸确实存在。",
            ap: 1, cost: { scrap: 2, fiber: 2 },
            requires: { requiresTech: ["R6"], requiresLocations: ["cave"] },
            effects: { flags: { whaleWhisper: true } }
          },
          {
            id: "whale2", name: "找到潮下洞", desc: "沿着鱼群和潮声找到潮下洞的入口。",
            ap: 1, cost: { fiber: 4, scrap: 2 },
            requires: { requiresTech: ["N3"] },
            effects: { flags: { whaleCaveFound: true } }
          },
          {
            id: "whale3", name: "修复铁鲸", desc: "用金属零件、鲸骨和陶土修好铁鲸的外壳。",
            ap: 2, cost: { scrap: 8, whaleBone: 2, clay: 4 },
            requires: { requiresTech: ["N3"] },
            effects: { flags: { whaleRepaired: true } }
          },
          {
            id: "whale4", name: "唤醒与试潜", desc: "在潮位合适的时候唤醒铁鲸，做一次浅潜测试。",
            ap: 2, cost: { whaleBone: 1, scrap: 4 },
            requires: { requiresTech: ["N4"], requiresLocations: ["cave"] },
            effects: { flags: { projectIronWhale: true, submarineReady: true } },
            event: "p_ironwhale_awake"
          }
        ]
      }
    },

    // 完整版公共科技树 24 节点 + 8 个出身专属节点。tech 是全局系统事实源；
    // 具体的地点/项目/阶段效果由 rules.js 按 id 解释，数据这里给出研发前置与文案。
    tech: {
      S1: {
        id: "S1", branch: "生存", name: "定置渔网",
        desc: "把线材编成定置渔网，让礁石滩自动留下渔获。",
        requiresClues: ["reefNet"], cost: { fiber: 2 }, ap: 1,
        effect: "解锁配方：自动渔网"
      },
      S2: {
        id: "S2", branch: "生存", name: "潮谷农法",
        desc: "辨认可食植物的生长习性，把野地变成稳定菜圃。",
        requiresClues: ["wildSeed"], cost: { seed: 1 }, ap: 1,
        effect: "解锁配方：菜圃"
      },
      S3: {
        id: "S3", branch: "生存", name: "自动炊事",
        desc: "用熏肉架和简单的灶台自动处理生食。",
        requiresBuildings: { smokeRack: 2 }, cost: { stone: 2 }, ap: 1,
        effect: "解锁配方：自动炊事台"
      },
      S4: {
        id: "S4", branch: "生存", name: "引水渠",
        desc: "顺着溪谷修一条引水渠，给营地留出更稳定的水。",
        requiresTech: ["S2"], requiresClues: ["valleyClimb"], cost: { wood: 4, stone: 3, clay: 2 }, ap: 1,
        effect: "自动阶段每日额外获得 1 份淡水"
      },
      S5: {
        id: "S5", branch: "生存", name: "潮谷药圃",
        desc: "把澜婆的草药经验与营地土壤结合起来。",
        requiresTech: ["N2"], requiresClues: ["herbLore"], cost: { herb: 2, clay: 2 }, ap: 1,
        effect: "自动阶段每 10 天额外获得 3 份草药"
      },
      S6: {
        id: "S6", branch: "生存", name: "夜巡铃",
        desc: "在营地周围挂上一圈铃铛，夜里有人靠近就能听见。",
        requiresTech: ["S3"], requiresBuildings: { fireStarter: 2 }, requiresTraps: 1,
        cost: { wood: 3, fiber: 2, scrap: 1 }, ap: 1,
        effect: "夜袭风险减半"
      },
      S7: {
        id: "S7", branch: "生存", name: "自动工坊",
        desc: "让营地在无人时也能慢慢积累基础材料。",
        requiresTech: ["S1", "S3"],
        requiresBuildings: { rainCollector: 2, autoNet: 1, garden: 1, autoCook: 1, fireStarter: 2 },
        cost: { stone: 4, scrap: 2, fiber: 3 }, ap: 2,
        effect: "自动阶段每 10 天额外获得 2 木材、1 线材、1 陶土"
      },
      R1: {
        id: "R1", branch: "救援", name: "听潮台修缮",
        desc: "清理听潮顶的旧台基，把信号平台重新立起来。",
        requiresTech: ["E3"], cost: { wood: 3, stone: 4, fiber: 2 }, ap: 1,
        effect: "开启项目「听潮信标」"
      },
      R2: {
        id: "R2", branch: "救援", name: "无线电修复",
        desc: "修复旧观测站留下的电台，让呼叫有机会传出去。",
        requiresTech: ["R1"], requiresClues: ["oldStation"], cost: { scrap: 3, fiber: 2 }, ap: 1,
        effect: "听潮信标后续阶段可用；信号线推进"
      },
      R3: {
        id: "R3", branch: "救援", name: "潮汐历",
        desc: "把旧站记录和屿民的潮汐知识拼成一张潮历。",
        requiresTech: ["R1"], requiresClues: ["oldStation"], cost: { scrap: 2, herb: 1 }, ap: 1,
        effect: "解锁听潮信标试发；记录潮汐与救援窗口"
      },
      R4: {
        id: "R4", branch: "救援", name: "修船术",
        desc: "把旧船龙骨、船壳和绳结的经验整理成能用的修船方法。",
        requiresFlags: { wreckDone: true }, cost: { wood: 4, fiber: 3, scrap: 2 }, ap: 1,
        effect: "开启项目「新舟」"
      },
      R5: {
        id: "R5", branch: "救援", name: "海图与洋流",
        desc: "以阿汐的海图和旧船日志为底，标出近海的潮路。",
        requiresTech: ["R4"], requiresClues: ["tideChart"], cost: { fiber: 3, clay: 2 }, ap: 1,
        effect: "新舟后续阶段可用；标记隐藏水路"
      },
      R6: {
        id: "R6", branch: "救援", name: "潜航",
        desc: "关于潮门和铁鲸的线索，加上足够的钓鱼经验，才够资格下潜。",
        requiresTech: ["E5", "N4"], requiresCounter: { manualFishing: 1000 },
        cost: { scrap: 2, fiber: 2 }, ap: 1,
        effect: "开启项目「铁鲸」"
      },
      N1: {
        id: "N1", branch: "屿民", name: "潮汐手语",
        desc: "学会潮谷的手势和称呼，才能和屿民公平交易与请教。",
        requiresNativeFlags: { contact: true }, cost: { fiber: 2 }, ap: 1,
        effect: "允许屿民交易和知识传授"
      },
      N2: {
        id: "N2", branch: "屿民", name: "听潮草药",
        desc: "澜婆教的草药知识，能在潮谷辨出几种常见的药材。",
        requiresTech: ["N1"], requiresClues: ["herbLore"], cost: { herb: 2, clay: 1 }, ap: 1,
        effect: "提高草药治疗；通往药圃与退热方"
      },
      N3: {
        id: "N3", branch: "屿民", name: "鲸骨工艺",
        desc: "岚教你的鲸骨加工方法，既不过分亵渎，也不浪费。",
        requiresTech: ["N1"], requiresClues: ["whaleCraft"], requiresNativeRelationMin: 30,
        cost: { whaleBone: 1, fiber: 2 }, ap: 1,
        effect: "新舟、铁鲸与鲸落相关阶段可用"
      },
      N4: {
        id: "N4", branch: "屿民", name: "潮门传说",
        desc: "听潮台下的传说逐渐拼成轮廓：潮门、低鸣、铁鲸。",
        requiresTech: ["N1"], requiresClues: ["tideGateLegend"], requiresNativeRelationMin: 40,
        cost: { fiber: 2, scrap: 1 }, ap: 1,
        effect: "潮下洞与铁鲸路线可用；开启潜航"
      },
      N5: {
        id: "N5", branch: "屿民", name: "归潮祭",
        desc: "在听潮台共祭之后，屿民终于愿意把归潮的承诺交给你。",
        requiresTech: ["N4"], requiresNativeFlags: { commune: true }, requiresNativeRelationMin: 50,
        cost: { whaleBone: 1, herb: 2 }, ap: 1,
        effect: "屿民联盟与归潮之约项目可用"
      },
      E1: {
        id: "E1", branch: "探索", name: "林间小径",
        desc: "沿着丛林里被落叶盖住的小径，找到通往潮谷的路。",
        requiresClues: ["jungleTrail"], cost: { fiber: 2, wood: 1 }, ap: 1,
        effect: "发现鸣溪谷（潮谷）"
      },
      E2: {
        id: "E2", branch: "探索", name: "登山绳",
        desc: "用线材和木桩固定一条上山的路。",
        requiresTech: ["E1"], requiresClues: ["valleyClimb"], cost: { fiber: 3, wood: 2 }, ap: 1,
        effect: "发现听潮顶"
      },
      E3: {
        id: "E3", branch: "探索", name: "遗迹测绘",
        desc: "把听潮顶的旧站与石阵画成一张能用的图。",
        requiresTech: ["E2"], requiresClues: ["oldStation"], cost: { stone: 2, scrap: 1 }, ap: 1,
        effect: "听潮台修缮与遗迹探索可用"
      },
      E4: {
        id: "E4", branch: "探索", name: "信号镜",
        desc: "把金属片磨成能在白天反射信号的镜子。",
        requiresTech: ["R2"], cost: { scrap: 2, stone: 1 }, ap: 1,
        effect: "听潮信标后续阶段 AP −1（最低 1）"
      },
      E5: {
        id: "E5", branch: "探索", name: "打捞钩",
        desc: "照着旧船上的残件做一把能钩住海底东西的工具。",
        requiresClues: ["dredgeHook"], cost: { scrap: 2, fiber: 2 }, ap: 1,
        effect: "发现潮下洞"
      },
      E6: {
        id: "E6", branch: "探索", name: "望远镜",
        desc: "把金属零件和线材拼成一支能用来看海与看山林的远镜。",
        requiresTech: ["E2"], cost: { scrap: 2, fiber: 1 }, ap: 1,
        effect: "搜查/逛逛更容易发现线索"
      },
      "O-SOL": {
        id: "O-SOL", branch: "出身", origin: "soldier", name: "军用电台",
        desc: "把旧军用电台的频率与呼叫方式重新调到可用状态。",
        requiresTech: ["R1"], cost: { scrap: 2, fiber: 2 }, ap: 1,
        effect: "听潮信标项目每阶段 AP −1（最低 1）；军用电台故事可用"
      },
      "O-HUN": {
        id: "O-HUN", branch: "出身", origin: "hunter", name: "兽王追踪",
        desc: "从蹄印、折断的枝条和兽群的反应里读出白角的路线。",
        requiresTech: ["E1"], cost: { fiber: 2, hide: 1 }, ap: 1,
        effect: "狩猎胜率额外 +5%；标记兽王踪迹"
      },
      "O-DOC": {
        id: "O-DOC", branch: "出身", origin: "doctor", name: "退热方",
        desc: "把潮谷的草药与剂量整理成一张能救人的方子。",
        requiresTech: ["N2"], cost: { herb: 2, clay: 1 }, ap: 1,
        effect: "草药治疗疾病成功率 +15%"
      },
      "O-FISH": {
        id: "O-FISH", branch: "出身", origin: "fisher", name: "潮下声呐",
        desc: "学会从回声和鱼群里听出海底的深浅与金属回响。",
        requiresTech: ["E5"], cost: { scrap: 2, fiber: 2 }, ap: 1,
        effect: "获得潮门传说线索；钓鱼成功率 +5%"
      },
      "O-STONE": {
        id: "O-STONE", branch: "出身", origin: "stonecutter", name: "石构",
        desc: "把石阵、听潮台和舟船结构里的受力关系吃透。",
        requiresTech: ["E3"], cost: { stone: 3, scrap: 1 }, ap: 1,
        effect: "听潮信标/新舟石构阶段 AP −1（最低 1）"
      },
      "O-FARM": {
        id: "O-FARM", branch: "出身", origin: "farmer", name: "耐寒种",
        desc: "选育能熬过冷夜的种子，让菜圃不再只看天气。",
        requiresTech: ["S2"], cost: { seed: 2, clay: 2 }, ap: 1,
        effect: "菜圃和自动阶段植物产出 +25%"
      },
      "O-EXP": {
        id: "O-EXP", branch: "出身", origin: "explorer", name: "古海图",
        desc: "把旧船的残页与阿汐的海图拼成一条失落的航线。",
        requiresTech: ["E2"], cost: { scrap: 2, fiber: 2 }, ap: 1,
        effect: "获得海图与洋流线索；搜查更稳定"
      },
      "O-BUT": {
        id: "O-BUT", branch: "出身", origin: "butcher", name: "鲸落保存",
        desc: "把鲸落、肉食和潮谷的保存法结合起来。",
        requiresTech: ["N3"], cost: { hide: 2, clay: 1 }, ap: 1,
        effect: "熏制/腌制保鲜 +2 天；肉食交易可用"
      }
    },

    // 线索只在事件/搜查中发现；研究节点和事件条件都读取这些 key。
    clues: {
      reefNet: { name: "破渔网", group: "生存", area: "礁石滩", source: "礁石滩的破渔网故事（搜查/逛逛）", desc: "退潮后挂在礁石上的旧渔网，能看出定置捕捞的办法。" },
      wildSeed: { name: "海鸟衔来的种子", group: "生存", area: "丛林", source: "丛林的海鸟种子故事（搜查/逛逛）", desc: "一种耐盐的野生种子，似乎是可栽培的植物。" },
      clayVein: { name: "湿润的陶土脉", group: "生存", area: "营地", source: "营地「湿泥下的陶土」搜查", passive: "营地搜查与溪谷采陶土额外 +1", desc: "营地附近有适合烧制和垫底的湿泥。" },
      jungleTrail: { name: "密林小径", group: "探索", area: "丛林", source: "丛林「密林小径」故事", desc: "丛林深处一条被落叶盖住的小路，尽头似乎有溪水声。" },
      valleyClimb: { name: "溪谷山道", group: "探索", area: "鸣溪谷", source: "溪谷/潮谷的山道故事", desc: "从潮谷通往听潮顶的攀爬路线。" },
      oldStation: { name: "旧观测站记录", group: "探索", area: "听潮顶", source: "听潮顶遗迹的旧站故事（搜查/逛逛）", desc: "听潮顶遗迹里残留的电台和气象记录。" },
      dredgeHook: { name: "打捞钩残件", group: "探索", area: "礁石滩", source: "礁石滩旧船/打捞故事", desc: "旧船附近找到的深海打捞工具部件。" },
      tideGateLegend: { name: "潮门传说", group: "屿民", area: "潮下洞/屿民", source: "潮下洞潮声、铁鲸相关事件或渔夫科技", desc: "屿民关于海下潮门与铁鲸的传说。" },
      herbLore: { name: "听潮草药", group: "屿民", area: "澜婆", source: "澜婆教学（屿民关系达标）", desc: "澜婆的草药知识，能分辨潮谷里的药材。" },
      stoneCraft: { name: "石构技艺", group: "屿民", area: "石生/探索", source: "石生教学或岛屿搜查事件", passive: "采石额外 +1", desc: "石生关于石阵、听潮台与舟船结构的经验。" },
      whaleCraft: { name: "鲸骨工艺", group: "屿民", area: "岚", source: "岚教学（屿民关系达标）", desc: "岚教你的鲸骨处理与保存方法。" },
      tideChart: { name: "海图与洋流", group: "屿民", area: "阿汐", source: "阿汐教学（屿民关系达标）", desc: "阿汐收藏的潮汐海图与洋流规律。" }
    },

    // 屿民关系与角色。nativeRelation 是全局关系倾向，nativeFlags 记录关键事件；
    // 交易与知识传授需要先学会 N1「潮汐手语」。
    native: {
      stages: [
        { min: -100, name: "敌对" },
        { min: -40, name: "警惕" },
        { min: -10, name: "中立" },
        { min: 20, name: "友善" },
        { min: 50, name: "同盟" }
      ],
      reconcile: { ap: 1, cost: { fiber: 2 }, relation: 15 },
      npcs: {
        lanpo: {
          id: "lanpo", name: "澜婆", role: "守潮人、药师、长老", icon: "herb",
          desc: "谨慎而睿智，记得旧船与铁鲸的传说。她看人先看手，再看眼睛。",
          teaches: {
            id: "herbLore", name: "听潮草药", desc: "辨认潮谷里的药材与用法。", relationMin: 10
          },
          offers: [
            { id: "lanpoSeeds", name: "换种子", desc: "用营地陶土换潮谷种子。", cost: { clay: 2 }, gain: { seed: 2 }, limit: 3, relation: 2 },
            { id: "lanpoHerbs", name: "换草药", desc: "用金属零件换晒好的草药。", cost: { scrap: 2 }, gain: { herb: 2 }, limit: 2, relation: 2 }
          ]
        },
        axi: {
          id: "axi", name: "阿汐", role: "观潮者、贝壳收集者", icon: "shellfish",
          desc: "好奇、话多，喜欢贝壳、外面的故事和能把海图讲清楚的客人。",
          teaches: {
            id: "tideChart", name: "海图与洋流", desc: "阿汐收藏的潮汐海图与洋流规律。", relationMin: 10
          },
          offers: [
            { id: "axiParts", name: "换金属零件", desc: "用线材换她从海边捡来的旧零件。", cost: { fiber: 3 }, gain: { scrap: 2 }, limit: 3, relation: 2 },
            { id: "axiClay", name: "换陶土", desc: "用木材换潮谷河岸的陶土。", cost: { wood: 2 }, gain: { clay: 2 }, limit: 2, relation: 2 }
          ]
        },
        shisheng: {
          id: "shisheng", name: "石生", role: "石匠、听潮台守卫", icon: "stone",
          desc: "务实、固执、少言；他看行动，不看言语。",
          teaches: {
            id: "stoneCraft", name: "石构", desc: "石阵、听潮台与舟船结构的受力经验。", relationMin: 10
          },
          offers: [
            { id: "shishengStone", name: "换石材", desc: "用木材换修好的石料。", cost: { wood: 4 }, gain: { stone: 3 }, limit: 3, relation: 2 },
            { id: "shishengScrap", name: "换金属零件", desc: "用陶土换他从旧站捡来的金属。", cost: { clay: 3 }, gain: { scrap: 1 }, limit: 2, relation: 2 }
          ]
        },
        lan: {
          id: "lan", name: "岚", role: "猎手、守卫", icon: "paw",
          desc: "警惕、好胜、重承诺；敌对与和解都走极端。",
          teaches: {
            id: "whaleCraft", name: "鲸骨工艺", desc: "鲸骨的处理、保存与使用。", relationMin: 10
          },
          offers: [
            { id: "lanBone", name: "换鲸骨", desc: "用兽皮换一段处理好的鲸骨。", cost: { hide: 1 }, gain: { whaleBone: 1 }, limit: 2, relation: 2 }
          ]
        }
      }
    },

    tiers: { S: 0.95, A: 0.85, B: 0.70, C: 0.50, D: 0.30 },
    tierOrder: ["D", "C", "B", "A", "S"],
    hpByStamina: { S: 150, A: 120, B: 100, C: 80, D: 60 },

    abilities: {
      plant: { name: "草木识别", icon: "herb", desc: "采摘成功率与草药治疗判定" },
      meat: { name: "肉类识别", icon: "meat", desc: "狩猎成功后额外分出一份肉的概率 = 当前成功率 × 50%" },
      purify: { name: "淡水净化", icon: "water", desc: "煮水时额外获得 1 份淡水的概率" },
      fire: { name: "生火", icon: "fire", desc: "打火石、钻木取火的成功率" },
      defense: { name: "防野兽", icon: "paw", desc: "夜袭时提供（当前成功率 − 50%）的胜率加成" },
      building: { name: "建筑", icon: "shelter", desc: "搭建居所、仓库、生火装置、集雨器等的判定" },
      crafting: { name: "工具制造", icon: "craft", desc: "制作工具、装备、熏肉架的判定" }
    },

    origins: [
      {
        id: "soldier", name: "退役军人", stamina: "A", combat: "A",
        skillName: "野外求生", skill: "草木识别、肉类识别 +1 档",
        flavor: "纪律与野外经验，是你仅有的行李。",
        abilityTierBonus: { plant: 1, meat: 1 }
      },
      {
        id: "hunter", name: "猎人", stamina: "B", combat: "A",
        skillName: "陷阱布置", skill: "最多可布置 2 个陷阱（其他人 1 个）",
        flavor: "你听得懂林子的呼吸。",
        trapMax: 2
      },
      {
        id: "doctor", name: "医生", stamina: "C", combat: "C",
        skillName: "草药识别", skill: "草木识别 +1 档；草药 ×2 治病必定成功",
        flavor: "你救过很多人，现在要救自己。",
        abilityTierBonus: { plant: 1 }, doctorCure: true
      },
      {
        id: "fisher", name: "渔夫", stamina: "B", combat: "C",
        skillName: "捕鱼", skill: "钓鱼成功率 +15%",
        flavor: "只要有水，你就有办法弄到吃的。",
        fishingBonus: 0.15
      },
      {
        id: "stonecutter", name: "石匠", stamina: "B", combat: "B",
        skillName: "工具制造", skill: "工具制造 +1 档；开局自带石斧（砍柴 +1）；采石 +1",
        flavor: "石头在你手里会变成工具。",
        abilityTierBonus: { crafting: 1 }, startsWithAxe: true, stoneBonus: 1
      },
      {
        id: "farmer", name: "农夫", stamina: "C", combat: "D",
        skillName: "草木识别", skill: "采摘果实额外 +1；冬季果实概率不衰减",
        flavor: "你认得土地愿意给出的东西。",
        fruitBonus: 1
      },
      {
        id: "explorer", name: "探险家", stamina: "A", combat: "B",
        skillName: "探索", skill: "海漂物资概率 6% → 11%；剥藤 +1",
        flavor: "未知的海岸线让你心跳加速。",
        driftChance: 0.11, fiberBonus: 1
      },
      {
        id: "butcher", name: "屠夫", stamina: "A", combat: "B",
        skillName: "肉类分割", skill: "狩猎获肉 +1；狩猎反伤减半",
        flavor: "你知道怎么让每一份肉都不被浪费。",
        meatBonus: 1, recoilMult: 0.5
      }
    ],

    fireTools: {
      flint: { id: "flint", name: "打火石", icon: "flint", bonus: 0.20, uses: null, desc: "生火成功率 +20%，可以无限次使用" },
      lighter: { id: "lighter", name: "打火机", icon: "lighter", guaranteed: true, uses: 15, desc: "生火必定成功，限 15 次" },
      matches: { id: "matches", name: "火柴一盒", icon: "matches", baseChance: 0.85, uses: 15, desc: "15 根火柴，每次 85% 成功；失败也会消耗 1 根" }
    },
    firePool: ["flint", "lighter", "matches"],
      fireDrill: { id: "drill", name: "钻木取火", icon: "fire", chanceFactor: 0.5, desc: "没有工具时的笨办法：成功率 = 生火能力 × 50%" },
      fireStarter: { id: "fireStarter", name: "营地生火装置", icon: "fire", desc: "已经搭好的取火装置：必定点燃火种，不消耗取火道具。" },

    tools: {
      spear: { id: "spear", name: "石矛", icon: "spear", weaponBonus: 0.10, desc: "狩猎胜率 +10%" },
      bow: { id: "bow", name: "弓箭", icon: "bow", weaponBonus: 0.10, recoilMult: 0.75, desc: "狩猎胜率 +10%，狩猎反伤 ×0.75" },
      rod: { id: "rod", name: "鱼竿", icon: "fish", desc: "解锁钓鱼" },
      knife: { id: "knife", name: "石刀", icon: "knife", weaponBonus: 0.05, skinGuaranteed: true, desc: "狩猎胜率 +5%；剥皮必定成功" },
      axe: { id: "axe", name: "石斧", icon: "axe", desc: "砍柴产出 +1" },
      vineSickle: { id: "vineSickle", name: "藤镰", icon: "sickle", desc: "剥藤产出 +1" },
      stoneHammer: { id: "stoneHammer", name: "石锤", icon: "hammer", desc: "采石产出 +1" },
      armor: { id: "armor", name: "兽皮护甲", icon: "hide", defenseBonus: 0.10, recoilMult: 0.8, desc: "夜袭胜率 +10%；狩猎反伤 ×0.8" },
      // P2 出身专属工具：每件工具只由对应出身制作，不占背包容量。
      signalGun: { id: "signalGun", name: "军用信号枪", icon: "fire", origin: "soldier", desc: "消耗 1 发弹药，威慑夜袭、推进听潮信标或帮助搜查。" },
      rifle: { id: "rifle", name: "猎枪", icon: "spear", origin: "hunter", huntingBonus: 0.25, ammoCost: 1, desc: "狩猎胜率 +25%，失败反伤减半；每次狩猎消耗 1 发弹药。" },
      shears: { id: "shears", name: "采药剪", icon: "herb", origin: "doctor", desc: "采药多获得 1 份草药，并有机会留下种子。" },
      fishBasket: { id: "fishBasket", name: "鱼篓", icon: "fish", origin: "fisher", desc: "鲜鱼保鲜 +2 天；钓鱼成功时有机会额外带回 1 条鱼。" },
      chisel: { id: "chisel", name: "石匠凿", icon: "stone", origin: "stonecutter", desc: "采石 +1；石构类项目推进更省行动点。" },
      hoe: { id: "hoe", name: "深耕锄", icon: "fruit", origin: "farmer", desc: "采摘额外获得 1 份植物性食物；潮谷种子收获更稳定。" },
      telescope: { id: "telescope", name: "探险望远镜", icon: "map", origin: "explorer", desc: "搜查/逛逛更容易发现线索或隐藏地点。" },
      boningKnife: { id: "boningKnife", name: "剔骨刀", icon: "knife", origin: "butcher", desc: "狩猎与处理大猎物时额外获得肉和兽皮。" }
    },
    foragePool: ["spear", "bow", "rod", "knife"],
    survivalPool: ["bandage", "antibiotics", "tent", "waterPack", "rope", "pelt"],
    survivalTools: {
      bandage: { id: "bandage", name: "绷带 ×2", icon: "bandage", desc: "可以立即治愈负伤", grant: { res: { bandage: 2 } } },
      antibiotics: { id: "antibiotics", name: "抗生素 ×1", icon: "medicine", desc: "可以立即治愈疾病", grant: { res: { antibiotic: 1 } } },
      tent: { id: "tent", name: "小帐篷", icon: "shelter", desc: "每夜恢复 5 点体力", grant: { perk: "tent" } },
      waterPack: { id: "waterPack", name: "淡水包", icon: "water", desc: "开局淡水 +3", grant: { res: { water: 3 } } },
      rope: { id: "rope", name: "绳索", icon: "fiber", desc: "开局线材 +3", grant: { res: { fiber: 3 } } },
      pelt: { id: "pelt", name: "皮毯", icon: "hide", desc: "每夜恢复 2 点体力；冬季还能御寒", grant: { perk: "pelt" } }
    },

    resources: {
      wood: { name: "木材", icon: "wood" },
      stone: { name: "石材", icon: "stone" },
      fiber: { name: "线材", icon: "fiber" },
      herb: { name: "草药", icon: "herb" },
      water: { name: "淡水", icon: "water" },
      hide: { name: "兽皮", icon: "hide" },
      bandage: { name: "绷带", icon: "bandage" },
      antibiotic: { name: "抗生素", icon: "medicine" },
      scrap: { name: "金属零件", icon: "scrap" },
      seed: { name: "种子", icon: "seed" },
      clay: { name: "陶土", icon: "clay" },
      whaleBone: { name: "鲸骨", icon: "whalebone" },
      ammo: { name: "弹药", icon: "ammo" }
    },
    resourceOrder: ["wood", "stone", "fiber", "herb", "water", "hide", "bandage", "antibiotic", "scrap", "seed", "clay", "whaleBone", "ammo"],

    materialSources: [
      { name: "木材", icon: "wood", sources: "营地「拾浮木」+1，或直接点击场景里的浮木堆；丛林「砍柴」+2（石斧 +3）；夜里的海漂物资" },
      { name: "石材", icon: "stone", sources: "礁石滩「采石」+1" },
      { name: "线材", icon: "fiber", sources: "丛林「剥藤」+1；绳索开局 +3；夜里的海漂物资" },
      { name: "草药", icon: "herb", sources: "丛林「采草药」成功 +1；「采摘」成功时 30% 附带 +1；旧船事件" },
      { name: "野果", icon: "fruit", sources: "丛林「采摘」成功（农夫额外 +1）；4 天内吃掉" },
      { name: "开局罐头 / 口粮", icon: "supply", sources: "每局随机携带 1 份肉罐头/鱼罐头/压缩口粮；罐头 30 天、口粮 60 天；提供蛋白质与脂肪" },
      { name: "淡水", icon: "water", sources: "营地「煮水」需有火：必得 2 份，概率额外 +1；淡水包开局 +3" },
      { name: "肉 / 鱼", icon: "meat", sources: "丛林「狩猎」、礁石滩「钓鱼」（需鱼竿，鱼分白条/鲤鱼/草鱼/鲈鱼/石斑鱼与 C/B/A/S 品质）；陷阱夜里捕获；有火时晚餐自动烤熟" },
      { name: "兽皮", icon: "hide", sources: "狩猎后剥皮（石刀必定成功）；陷阱捕获" },
      { name: "绷带 / 抗生素", icon: "bandage", sources: "生存保障类工具开局携带；旧船事件" },
      { name: "金属零件", icon: "scrap", sources: "礁石滩「逛逛」的旧零件；自动炊事台等设施" },
      { name: "种子", icon: "seed", sources: "丛林「逛逛」的种子；菜圃和研究" },
      { name: "陶土", icon: "clay", sources: "营地「搜查信息」的湿泥；菜圃和自动炊事台" },
      { name: "鲸骨", icon: "whalebone", sources: "礁石滩「逛逛」的搁浅鲸骨；潮下洞、潮谷交易" },
      { name: "弹药", icon: "ammo", sources: "退役军人的观察哨、猎人的猎具棚每 10 天制作（消耗金属零件）" },
      { name: "块茎 / 海藻 / 贝类", icon: "tuber", sources: "鸣溪谷「溪谷采集」；礁石滩「赶海」；潮下洞「潮下潜捞」" }
    ],

    itemUses: [
      { name: "木材", icon: "wood", uses: "生火与每晚续燃、搭建居所/仓库/生火装置/集雨器等设施、制作木制工具" },
      { name: "石材", icon: "stone", uses: "制作石斧、石矛、石刀、弓箭，搭建生火装置、仓库、集雨器" },
      { name: "线材", icon: "fiber", uses: "制作武器、工具、兽皮护甲、皮毯，搭建营地设施" },
      { name: "兽皮", icon: "hide", uses: "缝制兽皮护甲（夜袭胜率 +10%、狩猎反伤 ×0.8）；缝制皮毯（每夜恢复 2 体力）" },
      { name: "绷带", icon: "bandage", uses: "负伤时包扎治愈；没有负伤但体力未满时可应急包扎（+12 体力）" },
      { name: "抗生素", icon: "medicine", uses: "生病时服用立即治愈；部分随机事件可用来预防发热" },
      { name: "草药", icon: "herb", uses: "外敷治负伤；2 份煎服治疾病（医生必定成功）；部分随机事件可用" },
      { name: "淡水", icon: "water", uses: "每晚必饮 1 份；生火后可煮水补充，也可用于部分草药事件" },
      { name: "金属零件", icon: "scrap", uses: "自动炊事台、科技与后续设施/装备的维修和制作" },
      { name: "种子", icon: "seed", uses: "菜圃、研究（潮谷农法）和后续耐寒种/药圃" },
      { name: "陶土", icon: "clay", uses: "菜圃、自动炊事台和后续净水/药圃/容器" },
      { name: "鲸骨", icon: "whalebone", uses: "鲸骨工艺、新舟、听潮信标与屿民交易" },
      { name: "弹药", icon: "ammo", uses: "猎枪每次狩猎消耗 1 发；军用信号枪每次发射消耗 1 发" }
    ],

    foods: {
      shelfLife: {
        fruit: 4, rawMeat: 2, rawFish: 2, smoked: 6, tuber: 6, seaweed: 4, shellfish: 2,
        cannedMeat: 30, cannedFish: 30, ration: 60
      },
      meatGrades: {
        C: { heal: 2, protein: 25, fat: 12, stress: 0 },
        B: { heal: 3, protein: 25, fat: 12, stress: 0 },
        A: { heal: 5, protein: 25, fat: 35, stress: 0 },
        S: { heal: 8, protein: 25, fat: 35, stress: -20 }
      },
      // 野果主要提供糖分与快速体力，不作为蛋白质/脂肪来源。
      fruit: { heal: 2, protein: 0, fat: 0, stress: 0 },
      cannedMeat: { label: "肉罐头", heal: 6, protein: 30, fat: 18, stress: 0 },
      cannedFish: { label: "鱼罐头", heal: 5, protein: 28, fat: 10, stress: 0 },
      ration: { label: "压缩口粮", heal: 4, protein: 18, fat: 12, stress: 0 },
      fish: { heal: 3, protein: 25, fat: 12, stress: 0 },
      tuber: { heal: 3, protein: 8, fat: 10, stress: 0 },
      seaweed: { heal: 2, protein: 12, fat: 2, stress: 0 },
      shellfish: { heal: 4, protein: 18, fat: 5, stress: 0 },
      // 鱼种决定基础营养与每尾鱼肉份数；品质再提供份数加成与属性倍率。
      fishSpecies: [
        { id: "whiteStrip", name: "白条", weight: 38, meatQty: 1, heal: 2, protein: 20, fat: 8 },
        { id: "carp", name: "鲤鱼", weight: 30, meatQty: 2, heal: 3, protein: 25, fat: 11 },
        { id: "grassCarp", name: "草鱼", weight: 20, meatQty: 3, heal: 4, protein: 27, fat: 15 },
        { id: "perch", name: "鲈鱼", weight: 9, meatQty: 2, heal: 4, protein: 28, fat: 13 },
        { id: "grouper", name: "石斑鱼", weight: 3, meatQty: 3, heal: 6, protein: 30, fat: 16 }
      ],
      fishGrades: {
        C: { weight: 45, yieldBonus: 0, statMult: 0.85, stress: 0 },
        B: { weight: 30, yieldBonus: 0, statMult: 1, stress: 0 },
        A: { weight: 18, yieldBonus: 1, statMult: 1.15, stress: 0 },
        S: { weight: 7, yieldBonus: 2, statMult: 1.35, stress: -5 }
      }
    },

    // 营地幸运转盘：投入资源、食物或随身工具/装备；装备不能复制，多倍与转化会折算成材料。
    roulette: {
      rescueChance: 0.002,
      wishOutcomes: [
        { id: "vanish", label: "全部消失", short: "空", tone: "bad", weight: 40, multiplier: 0 },
        { id: "same", label: "原样返还", short: "原样", tone: "neutral", weight: 30, multiplier: 1 },
        { id: "double", label: "翻倍", short: "×2", tone: "good", weight: 20, multiplier: 2 },
        { id: "triple", label: "大丰收", short: "×3", tone: "good", weight: 10, multiplier: 3 }
      ],
      convertPool: ["wood", "stone", "fiber", "herb", "water", "hide", "bandage", "antibiotic"],
      // 无法叠加的随身物品：随机转化时按份折算；祈愿翻倍/三倍时，多出的倍数也会折算成随机材料。
      equipSalvage: {
        "fire:flint": 1, "fire:lighter": 2, "fire:matches": 2,
        "tool:axe": 4, "tool:spear": 3, "tool:bow": 6, "tool:rod": 3, "tool:knife": 3, "tool:armor": 4,
        "tool:vineSickle": 3, "tool:stoneHammer": 4,
        "tool:signalGun": 5, "tool:rifle": 6, "tool:shears": 3, "tool:fishBasket": 3,
        "tool:chisel": 4, "tool:hoe": 3, "tool:telescope": 3, "tool:boningKnife": 3,
        "perk:tent": 3, "perk:pelt": 5
      }
    },

    beasts: [
      { id: "deer", name: "鹿", icon: "deer", meatGrade: "A", meatQty: 6, hideGrade: "A", hideQty: 2, threat: "B", weight: 30, desc: "敏捷的食草动物，是可靠的主力猎物。" },
      { id: "porcupine", name: "豪猪", icon: "porcupine", meatGrade: "A", meatQty: 4, hideGrade: "A", hideQty: 1, threat: "B", weight: 20, desc: "反击凶狠，肉量不如鹿。" },
      { id: "boar", name: "野猪", icon: "boar", meatGrade: "A", meatQty: 6, hideGrade: "A", hideQty: 2, threat: "A", weight: 20, desc: "危险的对手，但收获丰厚。" },
      { id: "wolf", name: "狼", icon: "wolf", meatGrade: "A", meatQty: 5, hideGrade: "A", hideQty: 3, threat: "A", weight: 15, desc: "狡猾的掠食者，皮多肉也不少。" },
      { id: "bear", name: "黑熊", icon: "bear", meatGrade: "S", meatQty: 12, hideGrade: "S", hideQty: 5, threat: "S", weight: 10, desc: "岛上的顶级掠食者，没有把握不要出手。" },
      { id: "yak", name: "牦牛", icon: "yak", meatGrade: "S", meatQty: 30, hideGrade: "S", hideQty: 8, threat: "A", weight: 5, desc: "一旦猎到，接下来很多天都不用为肉发愁。" }
    ],
    threatDamage: { B: 10, A: 18, S: 30 },
    trapPrey: [
      { name: "松鼠", label: "松鼠肉", meatGrade: "C", meatQty: 1, hideQty: 1, chance: 0.60 },
      { name: "野兔", label: "兔肉", meatGrade: "B", meatQty: 2, hideQty: 1, chance: 0.40 }
    ],

    recipes: [
      {
        id: "shelter", name: "搭建居所", icon: "shelter", group: "营地", target: "shelter",
        cost: { wood: 3 }, skill: "building",
        effect: "夜袭伤害 28 → 18；每夜恢复 2 点体力", once: true
      },
      {
        id: "smokeRack", name: "搭建熏肉架", icon: "smoke", group: "营地", target: "smokeRack",
        cost: { wood: 4 }, skill: "crafting",
        effect: "解锁「熏制」：把生肉、生鱼变成可保存 6 天的熏食", once: true
      },
      {
        id: "trap", name: "布置陷阱", icon: "trap", group: "营地", target: "trap",
        cost: { wood: 3 }, skill: null,
        effect: "每天夜里 40% 概率捕获松鼠或野兔（猎人最多 2 个）"
      },
      {
        id: "warehouse", name: "搭建储物仓库", icon: "supply", group: "营地", target: "warehouse",
        cost: { wood: 5, stone: 3, fiber: 3 }, skill: "building",
        effect: "背包容量 +24（24 → 48）；工具与装备不占背包容量", once: true
      },
      {
        id: "fireStarter", name: "搭建生火装置", icon: "fire", group: "营地", target: "fireStarter",
        cost: { wood: 2, stone: 2, fiber: 1 }, skill: "building",
        effect: "解锁必定成功的取火方式「营地生火装置」，不再为生火失败浪费行动点", once: true
      },
      {
        id: "rainCollector", name: "搭建集雨器", icon: "water", group: "营地", target: "rainCollector",
        cost: { wood: 4, fiber: 2, stone: 1 }, skill: "building",
        effect: "每天入夜后自动收集 1 份淡水（背包需有空位）", once: true
      },
      {
        id: "researchBench", name: "搭建研究台", icon: "craft", group: "营地", target: "building", building: "researchBench", level: 1,
        cost: { wood: 4, stone: 3, fiber: 2 }, skill: "building",
        effect: "解锁「工程」面板的科技研究", once: true
      },
      {
        id: "autoNet", name: "搭建自动渔网", icon: "fish", group: "营地", target: "building", building: "autoNet", level: 1,
        cost: { wood: 5, fiber: 6, stone: 2 }, skill: "building", requiresTech: "S1",
        effect: "每 10 天自动获得约 8 份鱼；不计入手工钓鱼次数", once: true
      },
      {
        id: "autoFiber", name: "搭建藤蔓棚", icon: "fiber", group: "营地", target: "building", building: "autoFiber", level: 1,
        cost: { wood: 4, stone: 1, fiber: 3 }, skill: "building",
        effect: "每天入夜后自动采集 1 份线材（背包需有空位）；自动化阶段按天数结算", once: true
      },
      {
        id: "autoStone", name: "搭建采石台", icon: "stone", group: "营地", target: "building", building: "autoStone", level: 1,
        cost: { wood: 4, stone: 2, fiber: 2 }, skill: "building",
        effect: "每天入夜后自动采集 1 份石材（背包需有空位）；自动化阶段按天数结算", once: true
      },
      {
        id: "garden", name: "开辟菜圃", icon: "fruit", group: "营地", target: "building", building: "garden", level: 1,
        cost: { wood: 4, seed: 3, clay: 2 }, skill: "building", requiresTech: "S2",
        effect: "每 10 天自动获得约 12 份植物性食物", once: true
      },
      {
        id: "autoCook", name: "搭建自动炊事台", icon: "smoke", group: "营地", target: "building", building: "autoCook", level: 1,
        cost: { stone: 6, clay: 4, scrap: 2 }, skill: "building", requiresTech: "S3",
        requiresBuildings: { smokeRack: 2 },
        effect: "自动把生肉/生鱼加工成熟食/熏食，不消耗 AP", once: true
      },
      {
        id: "shelter2", name: "扩建居所 Lv2", icon: "shelter", group: "营地", target: "upgrade", building: "shelter", level: 2,
        cost: { wood: 5, stone: 2, fiber: 2 }, skill: "building",
        effect: "每日行动点 3 → 4；夜袭伤害 18 → 10"
      },
      {
        id: "shelter3", name: "扩建居所 Lv3", icon: "shelter", group: "营地", target: "upgrade", building: "shelter", level: 3,
        cost: { wood: 8, stone: 4, fiber: 3 }, skill: "building",
        effect: "每日行动点 4 → 5；夜袭伤害 10 → 4"
      },
      {
        id: "warehouse2", name: "扩建仓库 Lv2", icon: "supply", group: "营地", target: "upgrade", building: "warehouse", level: 2,
        cost: { wood: 6, stone: 4, fiber: 3 }, skill: "building",
        effect: "背包容量 48 → 72"
      },
      {
        id: "rainCollector2", name: "升级集雨器 Lv2", icon: "water", group: "营地", target: "upgrade", building: "rainCollector", level: 2,
        cost: { wood: 4, stone: 2, fiber: 2 }, skill: "building",
        effect: "每夜自动收集 2 份淡水（背包需有空位）"
      },
      {
        id: "smokeRack2", name: "升级熏肉架 Lv2", icon: "smoke", group: "营地", target: "upgrade", building: "smokeRack", level: 2,
        cost: { wood: 3, stone: 1, fiber: 2 }, skill: "crafting",
        effect: "烟熏食物保鲜 6 → 9 天"
      },
      {
        id: "fireStarter2", name: "升级生火装置 Lv2", icon: "fire", group: "营地", target: "upgrade", building: "fireStarter", level: 2,
        cost: { wood: 3, stone: 4, fiber: 2 }, skill: "building",
        effect: "夜间火种续燃不再消耗木材"
      },
      {
        id: "axe", name: "石斧", icon: "axe", group: "工具", target: "tool", toolId: "axe",
        cost: { stone: 2, wood: 1, fiber: 1 }, skill: "crafting",
        effect: "砍柴产出 +1", once: true
      },
      {
        id: "vineSickle", name: "制作藤镰", icon: "sickle", group: "工具", target: "tool", toolId: "vineSickle",
        cost: { wood: 2, stone: 1, fiber: 2 }, skill: "crafting",
        effect: "获得藤镰：剥藤产出 +1；与探险家加成叠加", once: true
      },
      {
        id: "stoneHammer", name: "制作石锤", icon: "hammer", group: "工具", target: "tool", toolId: "stoneHammer",
        cost: { wood: 2, stone: 2, fiber: 1 }, skill: "crafting",
        effect: "获得石锤：采石产出 +1；与石匠凿/石匠加成叠加", once: true
      },
      {
        id: "spear", name: "石矛", icon: "spear", group: "工具", target: "tool", toolId: "spear",
        cost: { stone: 1, wood: 1, fiber: 1 }, skill: "crafting",
        effect: "获得石矛：狩猎胜率 +10%", once: true
      },
      {
        id: "knife", name: "石刀", icon: "knife", group: "工具", target: "tool", toolId: "knife",
        cost: { stone: 1, wood: 1, fiber: 1 }, skill: "crafting",
        effect: "获得石刀：狩猎胜率 +5%；剥皮必定成功", once: true
      },
      {
        id: "rod", name: "鱼竿", icon: "fish", group: "工具", target: "tool", toolId: "rod",
        cost: { wood: 1, fiber: 2 }, skill: "crafting",
        effect: "获得鱼竿，解锁钓鱼", once: true
      },
      {
        id: "bow", name: "制作弓箭", icon: "bow", group: "工具", target: "tool", toolId: "bow",
        cost: { wood: 2, fiber: 3, stone: 1 }, skill: "crafting",
        effect: "获得弓箭：狩猎胜率 +10%，狩猎反伤 ×0.75", once: true
      },
      {
        id: "armor", name: "缝制兽皮护甲", icon: "hide", group: "装备", target: "tool", toolId: "armor",
        cost: { hide: 2, fiber: 2 }, skill: "crafting",
        effect: "获得兽皮护甲：夜袭胜率 +10%，狩猎反伤 ×0.8", once: true
      },
      {
        id: "pelt", name: "缝制皮毯", icon: "hide", group: "装备", target: "perk", perk: "pelt",
        cost: { hide: 3, fiber: 2 }, skill: "crafting",
        effect: "获得皮毯：每夜恢复 2 点体力（可与居所、小帐篷叠加）", once: true
      },
      {
        id: "signalGun", name: "制作军用信号枪", icon: "fire", group: "出身", origin: "soldier",
        target: "tool", toolId: "signalGun", cost: { wood: 2, scrap: 3, fiber: 2, hide: 1 }, skill: "crafting",
        effect: "获得军用信号枪：1 AP + 1 弹药，威慑夜袭、推进听潮信标或帮助搜查", once: true
      },
      {
        id: "rifle", name: "制作猎枪", icon: "spear", group: "出身", origin: "hunter",
        target: "tool", toolId: "rifle", cost: { wood: 3, scrap: 4, fiber: 2, hide: 1 }, skill: "crafting",
        effect: "获得猎枪：狩猎胜率 +25%，反伤减半；每次狩猎消耗 1 发弹药", once: true
      },
      {
        id: "shears", name: "制作采药剪", icon: "herb", group: "出身", origin: "doctor",
        target: "tool", toolId: "shears", cost: { wood: 2, stone: 2, fiber: 1, hide: 1 }, skill: "crafting",
        effect: "获得采药剪：采药额外 +1 草药，并有机会留下种子", once: true
      },
      {
        id: "fishBasket", name: "编织鱼篓", icon: "fish", group: "出身", origin: "fisher",
        target: "tool", toolId: "fishBasket", cost: { fiber: 4, wood: 2, hide: 1 }, skill: "crafting",
        effect: "获得鱼篓：鲜鱼保鲜 +2 天；钓鱼成功后有机会额外 +1 条鱼", once: true
      },
      {
        id: "chisel", name: "制作石匠凿", icon: "stone", group: "出身", origin: "stonecutter",
        target: "tool", toolId: "chisel", cost: { wood: 2, stone: 2, fiber: 1 }, skill: "crafting",
        effect: "获得石匠凿：采石 +1；石构项目每阶段 AP −1（最低 1）", once: true
      },
      {
        id: "hoe", name: "制作深耕锄", icon: "fruit", group: "出身", origin: "farmer",
        target: "tool", toolId: "hoe", cost: { wood: 3, stone: 1, fiber: 2 }, skill: "crafting",
        effect: "获得深耕锄：采摘额外 +1 份植物性食物；潮谷采集更稳定", once: true
      },
      {
        id: "telescope", name: "制作探险望远镜", icon: "map", group: "出身", origin: "explorer",
        target: "tool", toolId: "telescope", cost: { scrap: 2, fiber: 1, wood: 1 }, skill: "crafting",
        effect: "获得探险望远镜：搜查/逛逛额外获得本地线索或资源", once: true
      },
      {
        id: "boningKnife", name: "制作剔骨刀", icon: "knife", group: "出身", origin: "butcher",
        target: "tool", toolId: "boningKnife", cost: { stone: 2, fiber: 2, hide: 2 }, skill: "crafting",
        effect: "获得剔骨刀：狩猎/屠宰额外获得肉和兽皮", once: true
      },
      {
        id: "observationPost", name: "搭建观察哨", icon: "map", group: "出身", origin: "soldier",
        target: "building", building: "observationPost", level: 1,
        cost: { wood: 8, stone: 5, fiber: 3, scrap: 2 }, skill: "building",
        effect: "每 10 天自动制作 2 发弹药（耗 1 金属零件）；阶段预警与防守加成", once: true
      },
      {
        id: "hunterShed", name: "搭建猎具棚", icon: "trap", group: "出身", origin: "hunter",
        target: "building", building: "hunterShed", level: 1,
        cost: { wood: 5, hide: 2, fiber: 3, scrap: 1 }, skill: "building",
        effect: "每 10 天自动制作 4 发弹药（耗 2 金属零件）；兽皮处理 +1", once: true
      },
      {
        id: "pharmacy", name: "搭建简易药房", icon: "medicine", group: "出身", origin: "doctor",
        target: "building", building: "pharmacy", level: 1,
        cost: { wood: 5, stone: 3, fiber: 2, herb: 2 }, skill: "building",
        effect: "每 10 天自动治疗 1 次疾病/负伤；治疗判定 +1 档", once: true
      },
      {
        id: "tideNet", name: "架设潮汐渔网", icon: "fish", group: "出身", origin: "fisher",
        target: "building", building: "tideNet", level: 1,
        cost: { wood: 4, fiber: 8, stone: 1 }, skill: "building",
        effect: "每天自动捕获 0–3 条鱼，不耗 AP、不计手工钓鱼；可替代渔夫 T1 自动渔网", once: true
      },
      {
        id: "stoneWorkshop", name: "搭建石工坊", icon: "stone", group: "出身", origin: "stonecutter",
        target: "building", building: "stoneWorkshop", level: 1,
        cost: { stone: 8, wood: 4, fiber: 2, scrap: 1 }, skill: "building",
        effect: "每 10 天自动修复 1 处受损设施；设施损伤降低；石构项目 AP −1（最低 1）", once: true
      },
      {
        id: "nursery", name: "搭建育苗棚", icon: "seed", group: "出身", origin: "farmer",
        target: "building", building: "nursery", level: 1,
        cost: { wood: 5, clay: 4, seed: 2, fiber: 2 }, skill: "building",
        effect: "每 10 天额外产出 2 份种子；菜圃收获 +1 档；冬季菜圃保持一半产量", once: true
      },
      {
        id: "surveyStation", name: "搭建测绘站", icon: "map", group: "出身", origin: "explorer",
        target: "building", building: "surveyStation", level: 1,
        cost: { wood: 5, stone: 3, scrap: 2, fiber: 2 }, skill: "building",
        effect: "每 10 天自动标记 1 条未发现的探索线索；搜查/逛逛额外线索", once: true
      },
      {
        id: "smokehouse", name: "搭建熏腌坊", icon: "smoke", group: "出身", origin: "butcher",
        target: "building", building: "smokehouse", level: 1,
        cost: { wood: 5, stone: 3, clay: 2, hide: 1 }, skill: "building",
        effect: "熏/腌保鲜 +50%；每 10 天自动加工 2 份生食；解锁肉食交易", once: true
      },
      {
        id: "waterChannel", name: "修建引水渠", icon: "water", group: "营地",
        target: "building", building: "waterChannel", level: 1,
        cost: { wood: 4, stone: 3, clay: 2 }, skill: "building", requiresTech: "S4",
        effect: "T2：每夜自动收集 1 份淡水；自动化阶段按天数结算（与集雨器、S4叠加）", once: true
      },
      {
        id: "herbGarden", name: "开辟药圃", icon: "herb", group: "营地",
        target: "building", building: "herbGarden", level: 1,
        cost: { wood: 3, stone: 2, clay: 2, herb: 1 }, skill: "building", requiresTech: "S5",
        effect: "T2：每 10 天自动获得约 6 份草药（背包需有空位）", once: true
      },
      {
        id: "nightBell", name: "悬挂夜巡铃", icon: "warning", group: "营地",
        target: "building", building: "nightBell", level: 1,
        cost: { wood: 3, fiber: 2, scrap: 1 }, skill: "building", requiresTech: "S6",
        effect: "T2：夜袭概率与失败伤害各降低 25%，提供预警", once: true
      }
    ],

    locations: [
      {
        id: "camp", name: "营地", subtitle: "背风的沙滩", tabHint: "生火 · 煮水 · 拾柴 · 建造 · 搜查",
        scene: "assets/art/scenes/camp.webp",
        desc: "火种与居所所在的地方。生火、煮水、建造与休整都在这里；浮木堆可以直接点击拾柴（+1 木材）。搜查信息能找到陶土与旧时代留下的线索。",
        actions: ["lightFire", "boil", "pickWood", "craft", "smoke", "rest", "treat", "searchInfo", "signalGun", "repair", "depart"],
        search: {
          action: "searchInfo",
          fallback: { res: { clay: 1 }, text: "你在营地边的湿泥里挖到 1 份陶土。" }
        },
        hotspots: [
          { id: "hotspot-pickwood", type: "action", action: "pickWood", label: "拾浮木 +1", icon: "wood", x: 15, y: 69.5, pulse: true },
          { id: "hotspot-fire", type: "fire", icon: "fire", x: 54.2, y: 60.5 },
          { id: "hotspot-go-jungle", type: "location", target: "jungle", label: "去丛林砍柴 →", icon: "wood", x: 82, y: 37 }
        ]
      },
      {
        id: "jungle", name: "丛林", subtitle: "潮湿的密林", tabHint: "砍柴 · 采摘 · 采药 · 狩猎 · 逛逛",
        scene: "assets/art/scenes/jungle.webp",
        desc: "果实、草药、木柴与线材的来源，也藏着危险的野兽。竹木与倒木可以砍伐（木材 +2）；逛逛能找到种子与脚印。",
        actions: ["gather", "gatherHerb", "chop", "fiber", "hunt", "wander"],
        search: {
          action: "wander",
          fallback: { res: { seed: 1 }, text: "你在落叶和鸟粪之间找到 1 份种子。" }
        },
        hotspots: [
          { id: "hotspot-chop", type: "action", action: "chop", label: "砍柴 +2", icon: "wood", x: 19, y: 34, pulse: true },
          { id: "hotspot-gather", type: "action", action: "gather", label: "采摘野果", icon: "fruit", x: 50, y: 63 },
          { id: "hotspot-herb", type: "action", action: "gatherHerb", label: "采草药", icon: "herb", x: 32, y: 78 },
          { id: "hotspot-hunt", type: "action", action: "hunt", label: "狩猎", icon: "paw", x: 79, y: 46 }
        ]
      },
      {
        id: "reef", name: "礁石滩", subtitle: "退潮后的岩岸", tabHint: "钓鱼 · 采石 · 逛逛",
        scene: "assets/art/scenes/reef.webp",
        desc: "海鱼在浅水里游动，石块散落在岸边。需要鱼竿才能钓鱼；采石可获得石材 +1；逛逛会捡到旧零件和海的痕迹。",
        actions: ["fish", "mine", "shoreForage", "wander"],
        search: {
          action: "wander",
          fallback: { res: { scrap: 1 }, text: "你在礁石缝里找到 1 枚旧金属零件。" }
        },
        hotspots: [
          { id: "hotspot-fish", type: "action", action: "fish", label: "钓鱼", icon: "fish", x: 43, y: 52 },
          { id: "hotspot-mine", type: "action", action: "mine", label: "采石 +1", icon: "stone", x: 80, y: 65 }
        ]
      },
      {
        id: "valley", name: "鸣溪谷", subtitle: "潮谷梯田与屿民村落", tabHint: "溪谷采集 · 陶土 · 草药 · 逛逛",
        scene: "assets/art/scenes/valley.webp", unlockTech: "E1",
        desc: "丛林尽头的水声越来越近。梯田沿着溪水铺开，吊脚屋前晒着鱼干和药草；潮谷的屿民在这里生活。",
        actions: ["valleyForage", "valleyClay", "gatherHerb", "wander"],
        search: {
          action: "wander",
          fallback: { res: { seed: 1 }, text: "你在溪边的草丛里又找到 1 份种子。" }
        },
        hotspots: [
          { id: "hotspot-valley-forage", type: "action", action: "valleyForage", label: "溪谷采集", icon: "tuber", x: 28, y: 68 },
          { id: "hotspot-valley-clay", type: "action", action: "valleyClay", label: "取陶土 +2", icon: "clay", x: 72, y: 73 },
          { id: "hotspot-valley-wander", type: "action", action: "wander", label: "沿着溪边走", icon: "map", x: 51, y: 43 }
        ]
      },
      {
        id: "peak", name: "听潮顶", subtitle: "风切的高地与旧观测站", tabHint: "采石 · 遗迹 · 逛逛",
        scene: "assets/art/scenes/peak.webp", unlockTech: "E2",
        desc: "风从海面直吹上来，石阵和旧观测站的残墙立在高处。这里能采石、搜查遗迹，也能听见很远的海潮。",
        actions: ["mine", "wander"],
        search: {
          action: "wander",
          fallback: { res: { scrap: 1 }, text: "你在遗迹的缝里找到 1 枚旧金属零件。" }
        },
        hotspots: [
          { id: "hotspot-peak-mine", type: "action", action: "mine", label: "采石 +1", icon: "stone", x: 25, y: 66 },
          { id: "hotspot-peak-wander", type: "action", action: "wander", label: "探查遗迹", icon: "map", x: 70, y: 48 }
        ]
      },
      {
        id: "cave", name: "潮下洞", subtitle: "沉船湾与铁鲸的低鸣", tabHint: "潮下潜捞 · 海藻 · 贝类 · 逛逛",
        scene: "assets/art/scenes/underwater-cave.webp", unlockTech: "E5",
        desc: "潮水退进岩洞，海水在洞顶投下摇晃的光。这里能潜捞海藻、贝类和旧金属，也藏着潮门与铁鲸的低鸣。",
        actions: ["dive", "wander"],
        search: {
          action: "wander",
          fallback: { res: { scrap: 1 }, text: "你在潮痕里找到 1 枚旧金属零件。" }
        },
        hotspots: [
          { id: "hotspot-cave-dive", type: "action", action: "dive", label: "潮下潜捞", icon: "seaweed", x: 42, y: 63 },
          { id: "hotspot-cave-wander", type: "action", action: "wander", label: "听潮下的声音", icon: "map", x: 72, y: 45 }
        ]
      }
    ],

    actions: {
      lightFire: { id: "lightFire", name: "生火", icon: "fire", desc: "选择一种取火方式点燃营地火种；搭好生火装置后可以必定点燃。" },
      boil: { id: "boil", name: "煮水", icon: "water", desc: "需要火种：必定获得 2 份淡水，并有机会额外 +1。" },
      pickWood: { id: "pickWood", name: "拾浮木", icon: "wood", desc: "在营地周围捡拾冲上沙滩的浮木：木材 +1。去丛林砍柴更高效（+2，石斧 +3）。" },
      craft: { id: "craft", name: "建造 / 制作", icon: "craft", desc: "用材料搭建居所、熏肉架、陷阱或制作工具。" },
      smoke: { id: "smoke", name: "熏制", icon: "smoke", desc: "需要熏肉架和火：把生肉、生鱼熏制为可保存 6 天的熏食。" },
      rest: { id: "rest", name: "休整", icon: "rest", desc: "休息片刻：恢复体力并舒缓压力，消耗 1 行动点。" },
      treat: { id: "treat", name: "治疗", icon: "bandage", desc: "用绷带、草药或抗生素处理负伤与疾病，消耗 1 行动点。" },
      gather: { id: "gather", name: "采摘", icon: "fruit", desc: "寻找野果和草药；成功后 30% 概率额外找到草药。" },
      gatherHerb: { id: "gatherHerb", name: "采草药", icon: "herb", desc: "专门在草丛和树根旁找药：按草木识别判定，成功获得草药 +1。" },
      chop: { id: "chop", name: "砍柴", icon: "wood", desc: "收集木材 +2；拥有石斧时 +3。" },
      fiber: { id: "fiber", name: "剥藤", icon: "fiber", desc: "收集线材；基础 +1，探险家额外 +1。" },
      hunt: { id: "hunt", name: "狩猎", icon: "paw", desc: "需要武器。选择今日遇见的猎物，胜率不足 55% 时无法出手。" },
      fish: { id: "fish", name: "钓鱼", icon: "fish", desc: "需要鱼竿。成功获得一尾随机的鱼（白条/鲤鱼/草鱼/鲈鱼/石斑鱼）；鱼种与 C/B/A/S 品质会影响鱼肉份数和每份营养。" },
      mine: { id: "mine", name: "采石", icon: "stone", desc: "收集石材；基础 +1，石匠额外 +1，石匠凿再 +1。" },
      searchInfo: { id: "searchInfo", name: "搜查信息", icon: "map", desc: "在营地内外搜查线索：优先触发当地故事，否则找到少量陶土。" },
      wander: { id: "wander", name: "逛逛", icon: "paw", desc: "在附近逛逛：优先触发当地故事，否则找到少量本地资源。" },
      valleyForage: { id: "valleyForage", name: "溪谷采集", icon: "tuber", desc: "在潮谷的梯田和溪边采集块茎与种子；消耗 1 AP。" },
      valleyClay: { id: "valleyClay", name: "取陶土", icon: "clay", desc: "沿着溪岸挖取 2 份陶土；消耗 1 AP。" },
      shoreForage: { id: "shoreForage", name: "赶海", icon: "shellfish", desc: "在退潮的礁石间收集海藻和贝类；消耗 1 AP。" },
      dive: { id: "dive", name: "潮下潜捞", icon: "seaweed", desc: "潜入潮下洞打捞海藻、贝类和旧金属；有受伤风险，消耗 1 AP。" },
      signalGun: { id: "signalGun", name: "军用信号枪", icon: "fire", requiresTool: "signalGun", desc: "消耗 1 AP + 1 弹药：威慑下一次夜袭、推进听潮信标或让下一次搜查额外获得线索。" }
      ,repair: { id: "repair", name: "修缮设施", icon: "craft", desc: "风暴或台风可能损坏营地设施。消耗 1 AP + 2 木材修复一处受损设施；石工坊会在阶段结算时自动修复。" },
      depart: { id: "depart", name: "提前离岛", icon: "map", desc: "已完成信标/新舟/屿民同盟/铁鲸任一路线时，在归潮日前启程；按已完成路线结算救援结局。留下等待归潮日则不要点它。" }
    },

    events: {
      wreckedBoat: {
        id: "wreckedBoat",
        kicker: "第 4 天 · 礁石浅滩",
        title: "搁浅的旧船",
        image: "assets/art/events/wrecked-boat.webp",
        text: "退潮后，一艘锈迹斑斑的旧船半搁在浅滩上。船身已经开裂，底舱的木板看起来一撬就碎。",
        choices: [
          {
            id: "surface", title: "仔细搜刮表层", tone: "safe",
            desc: "稳妥地拿走看得见、够得着的东西。",
            risk: "无风险",
            preview: "木材 +2 · 线材 +2 · 淡水 +1"
          },
          {
            id: "risky", title: "撬开底舱", tone: "risky", chance: 0.65,
            desc: "底舱也许藏着更珍贵的补给，但塌落的木板可能会砸伤你。",
            risk: "65%：木材 +3、石材 +2、绷带 +1、抗生素 +1\n35%：体力 −10，仅木材 +1",
            preview: "风险与回报并存"
          }
        ]
      },
      storm: {
        id: "storm", random: true,
        kicker: "随机事件 · 暴雨",
        title: "暴雨将至",
        image: "assets/art/events/storm.webp",
        text: "乌云压低了海面，风里带着潮湿的雨腥味。今晚的雨恐怕不会小，得提前做点准备。",
        choices: [
          {
            id: "reinforce", title: "加固营地，安稳过夜", tone: "safe",
            desc: "有居所就检查棚顶；否则用 2 份木材压住临时雨棚。两样都没有就只能淋雨了。",
            preview: "有居所：无消耗；否则木材 −2；都不够：体力 −6，可能受寒"
          },
          {
            id: "endure", title: "裹紧衣服硬扛", tone: "risky", chance: 0.60,
            desc: "不消耗物资，赌一把自己的体格。",
            risk: "40%：体力 −4，且可能生病 4 天",
            preview: "无消耗"
          }
        ]
      },
      fever: {
        id: "fever", random: true,
        kicker: "随机事件 · 夜半发热",
        title: "夜半发热",
        image: "assets/art/scenes/camp.webp",
        text: "半夜你被一阵寒意惊醒，额头却烫得厉害。得赶紧想办法退烧，否则天亮后会更难受。",
        choices: [
          {
            id: "herbal", title: "煎一碗退烧草药", tone: "safe",
            desc: "背包里有草药就煎服；没有的话只能多喝热水，听天由命。",
            preview: "草药 −1（有则必定退烧）；没有则 50% 生病 4 天"
          },
          {
            id: "antibiotic", title: "服用抗生素", tone: "safe",
            desc: "若有抗生素，服用后立即退烧；没有的话只能硬扛。",
            preview: "抗生素 −1（有则必定退烧）；没有则 50% 生病 4 天"
          },
          {
            id: "endure", title: "硬扛到天亮", tone: "risky", chance: 0.50,
            desc: "身体底子好，也许能扛过去。",
            risk: "50%：生病 4 天",
            preview: "无消耗"
          }
        ]
      },
      scratch: {
        id: "scratch", random: true,
        kicker: "随机事件 · 丛林擦伤",
        title: "荆棘划伤",
        image: "assets/art/scenes/jungle.webp",
        text: "穿过灌木时，一根带刺的藤蔓划破了你的手臂。伤口不深，但得赶紧处理一下。",
        choices: [
          {
            id: "wash", title: "用清水冲洗", tone: "risky", chance: 0.75,
            desc: "用随身清水简单冲洗，不消耗包扎物资。",
            risk: "25%：伤口发炎，体力 −4，负伤 3 天",
            preview: "无消耗"
          },
          {
            id: "bandage", title: "用绷带包扎", tone: "safe",
            desc: "消耗 1 条绷带，稳妥地避免负伤；没有绷带时只能用布条应急。",
            preview: "绷带 −1；没有则 25% 负伤 3 天"
          },
          {
            id: "herb", title: "敷上草药", tone: "safe",
            desc: "消耗 1 份草药，稳妥地避免负伤；没有草药时只能硬撑。",
            preview: "草药 −1；没有则 25% 负伤 3 天"
          }
        ]
      },
      tracks: {
        id: "tracks", random: true,
        kicker: "随机事件 · 兽踪",
        title: "林间的兽踪",
        image: "assets/art/scenes/jungle.webp",
        text: "泥地上有一串新鲜的蹄印，旁边的灌木被撞得东倒西歪。也许能顺着踪迹找到猎物。",
        choices: [
          {
            id: "avoid", title: "避开兽径，检查陷阱", tone: "safe",
            desc: "稳妥地绕开踪迹，顺手检查自己布下的陷阱。",
            preview: "无风险；若有陷阱且有收获，可获得兽皮"
          },
          {
            id: "track", title: "循着足迹追猎", tone: "risky", chance: 0.55,
            desc: "有武器才追得动；成功会带回肉和兽皮，失败会受伤。",
            risk: "失败：体力 −12，负伤 3 天",
            preview: "需要武器；武器越好胜率越高"
          }
        ]
      },
      berries: {
        id: "berries", random: true,
        kicker: "随机事件 · 陌生果丛",
        title: "陌生果丛",
        image: "assets/art/scenes/jungle.webp",
        text: "灌木上结着一串紫黑色的浆果，你从没见过这种果子。",
        choices: [
          {
            id: "safe", title: "只采认识的果实", tone: "safe",
            desc: "放弃陌生浆果，但顺手采下旁边认识的野果。",
            preview: "野果 +1（需要背包空间）"
          },
          {
            id: "taste", title: "试吃一颗", tone: "risky", chance: 0.70,
            desc: "凭草木识别判断是否有毒。",
            risk: "30%：生病 4 天，压力 +5",
            preview: "成功：野果 +2"
          }
        ]
      }
    },

    // 通用故事事件（P1 先接三条搜查线，后续阶段扩充到完整事件库）。
    // 事件效果由 rules.js 的通用效果解释器执行；旧 events 仍供当前切片使用。
    storyEvents: {
      s_camp_clay: {
        id: "s_camp_clay", pool: "search", locations: ["camp"], once: true,
        kicker: "营地 · 搜查信息", title: "湿泥下的陶土",
        image: "assets/art/scenes/camp.webp",
        text: "营地边的低洼处有一层发暗的湿泥，手指捻开时细腻得不像普通沙土。也许能派上用场。",
        choices: [
          {
            id: "dig", title: "挖开湿泥", tone: "safe",
            desc: "沿着湿泥层往下挖，把能用的陶土带回营地。",
            preview: "陶土 +2 · 线索「湿润的陶土脉」",
            effects: { res: { clay: 2 }, clues: ["clayVein"] },
            text: "你挖出一小堆湿润的陶土。这里的土层很厚，以后还能再来取。"
          },
          {
            id: "mark", title: "只记下位置", tone: "safe",
            desc: "先不动手，记住这处陶土脉的位置。",
            preview: "线索「湿润的陶土脉」",
            effects: { clues: ["clayVein"] },
            text: "你在营地边做了个记号，记住了这处湿泥的位置。"
          }
        ]
      },
      s_jungle_seed: {
        id: "s_jungle_seed", pool: "search", locations: ["jungle"], once: true,
        kicker: "丛林 · 逛逛", title: "海鸟衔来的种子",
        image: "assets/art/scenes/jungle.webp",
        text: "一截倒木的裂缝里长出几株没见过的嫩芽，旁边散落着被海鸟啄开的硬壳。",
        choices: [
          {
            id: "collect", title: "收集种子和嫩芽", tone: "safe",
            desc: "把能辨认的种子和嫩芽小心收好。",
            preview: "种子 +2 · 线索「海鸟衔来的种子」",
            effects: { res: { seed: 2 }, clues: ["wildSeed"] },
            text: "这些种子外壳坚硬、耐盐，看起来可以被种活。"
          },
          {
            id: "observe", title: "先观察生长环境", tone: "safe",
            desc: "记下它们生长的位置和土壤，以后再采集。",
            preview: "线索「海鸟衔来的种子」",
            effects: { clues: ["wildSeed"] },
            text: "你记下了嫩芽周围的土壤和光照。以后可以照着这个条件开一块地。"
          }
        ]
      },
      s_reef_net: {
        id: "s_reef_net", pool: "search", locations: ["reef"], once: true,
        kicker: "礁石滩 · 逛逛", title: "礁石间的破渔网",
        image: "assets/art/scenes/reef.webp",
        text: "退潮后的礁石缝里卡着一块破渔网，网绳被海水泡得发白，但结仍很结实。",
        choices: [
          {
            id: "salvage", title: "拆下还能用的网绳", tone: "safe",
            desc: "把破网拆开，带走能用的线材和网结。",
            preview: "线材 +1 · 线索「破渔网」",
            effects: { res: { fiber: 1 }, clues: ["reefNet"] },
            text: "你把还能用的网结拆下来，也看明白了它原本是怎么固定在礁石间的。"
          },
          {
            id: "study", title: "研究它的固定方法", tone: "safe",
            desc: "不急着拆，先研究潮水如何把鱼留在网里。",
            preview: "线索「破渔网」",
            effects: { clues: ["reefNet"] },
            text: "你记下了网的角度、固定点和潮流方向。只要材料够，可以照着做一张新的。"
          }
        ]
      },
      s_jungle_trail: {
        id: "s_jungle_trail", pool: "search", locations: ["jungle"], once: true,
        kicker: "丛林 · 逛逛", title: "被落叶盖住的小径",
        image: "assets/art/scenes/jungle.webp",
        text: "一截倒木后面露出一条被人踩过、又被落叶重新盖住的小径。空气里有湿润的水汽，远处隐约传来水声。",
        choices: [
          {
            id: "follow", title: "沿着小径走一段", tone: "safe",
            desc: "把倒木旁边的藤蔓拨开，沿着小径走到能听见水声的地方。",
            preview: "线索「密林小径」 · 线材 +1",
            effects: { clues: ["jungleTrail"], res: { fiber: 1 } },
            text: "你记下了这条小径的走向。溪水声就在树影之后，潮谷应该不远。"
          },
          {
            id: "mark", title: "先记下入口", tone: "safe",
            desc: "在倒木上做一个记号，等准备好再进去。",
            preview: "线索「密林小径」",
            effects: { clues: ["jungleTrail"] },
            text: "你在倒木上刻下记号，记住了这条通往潮谷的小径。"
          }
        ]
      },
      s_reef_dredge: {
        id: "s_reef_dredge", pool: "search", locations: ["reef"], once: true,
        kicker: "礁石滩 · 逛逛", title: "旧船下的打捞钩",
        image: "assets/art/scenes/reef.webp",
        text: "旧船的阴影里卡着一件带倒钩的旧工具，柄已经被海水泡得像石头，钩尖却还完整。",
        choices: [
          {
            id: "study", title: "带回研究它的结构", tone: "safe",
            desc: "把打捞钩残件带回营地，看看能不能照着做一把。",
            preview: "线索「打捞钩残件」 · 金属零件 +1",
            effects: { clues: ["dredgeHook"], res: { scrap: 1 } },
            text: "你摸清了倒钩和绳结的受力方式。只要找到足够的金属和线材，就能做一把新的。"
          },
          {
            id: "leave", title: "先留在原处", tone: "safe",
            desc: "记住旧船和打捞钩的位置，等需要时再回来。",
            preview: "线索「打捞钩残件」",
            effects: { clues: ["dredgeHook"] },
            text: "你把旧船的位置和潮位记在心里。下次退潮时，可以带上工具来取。"
          }
        ]
      },
      s_reef_strand: {
        id: "s_reef_strand", pool: "search", locations: ["reef"], once: true,
        kicker: "礁石滩 · 逛逛", title: "潮水送来的鲸骨",
        image: "assets/art/scenes/reef.webp",
        text: "一大段鲸骨搁浅在礁石背风的一面，骨面被潮水磨得发白。海浪已经把它推得很远，显然不是今天才漂来的。",
        choices: [
          {
            id: "take", title: "带回两大段鲸骨", tone: "safe",
            desc: "把能搬动的鲸骨带回营地，也许能做成工具或船的材料。",
            preview: "鲸骨 +2",
            effects: { res: { whaleBone: 2 } },
            text: "你分两次把鲸骨拖回营地。它们很重，但骨纹细密，应该能派上大用场。"
          },
          {
            id: "small", title: "只取一小段", tone: "safe",
            desc: "只带走一段鲸骨，剩下的留给潮水和岛上的生灵。",
            preview: "鲸骨 +1",
            effects: { res: { whaleBone: 1 } },
            text: "你只取了一小段鲸骨。剩下的骨头在潮水里慢慢起伏，像还在呼吸。"
          }
        ]
      },
      s_valley_climb: {
        id: "s_valley_climb", pool: "search", locations: ["valley"], once: true,
        kicker: "鸣溪谷 · 逛逛", title: "通往听潮顶的山道",
        image: "assets/art/scenes/valley.webp",
        text: "梯田尽头有一条被藤蔓掩盖的石阶，沿着山壁往上，风里有明显的潮气。",
        choices: [
          {
            id: "climb", title: "记下山道的起点", tone: "safe",
            desc: "记下石阶的位置和固定点，回去准备登山绳。",
            preview: "线索「溪谷山道」",
            effects: { clues: ["valleyClimb"] },
            text: "你在石阶口系了一段醒目的纤维。听潮顶应该就在这条山道上面。"
          },
          {
            id: "herbs", title: "先看看山道旁的草药", tone: "safe",
            desc: "山道边有几株能用的草药，顺手采下。",
            preview: "线索「溪谷山道」 · 草药 +1",
            effects: { clues: ["valleyClimb"], res: { herb: 1 } },
            text: "你采下几株草药，也记住了石阶的起点。回去可以开始准备登山绳了。"
          }
        ]
      },
      s_native_first: {
        id: "s_native_first", pool: "search", locations: ["valley"], once: true,
        kicker: "鸣溪谷 · 潮谷", title: "梯田边的守潮人",
        image: "assets/art/scenes/valley.webp",
        text: "吊脚屋前，几个人停下了手里的活。一个背着药篓的年长女人抬眼看你，旁边的年轻观潮者放下了手里的贝壳。他们没拿武器，但也没有让路。",
        choices: [
          {
            id: "wave", title: "放下工具，先挥手", tone: "safe",
            desc: "你把手里的东西放在地上，空出手来向他们致意。",
            preview: "与屿民初次接触 · 关系 +10",
            effects: { nativeFlags: { contact: true }, nativeRelation: 10 },
            text: "年长的女人点了点头。她没有笑，但往旁边让了半步——潮谷第一次没有把你当成一阵风。"
          },
          {
            id: "wait", title: "停在原地，等对方先开口", tone: "safe",
            desc: "不靠近，也不退走，等他们决定怎么对待你。",
            preview: "与屿民初次接触 · 关系 +5",
            effects: { nativeFlags: { contact: true }, nativeRelation: 5 },
            text: "你们隔着几步远互相打量。年轻观潮者先开了口，说了几个你听不懂的音节。"
          },
          {
            id: "takeBone", title: "趁他们不备，拿走一段鲸骨", tone: "risky",
            desc: "你看见屋檐下晾着一段鲸骨，决定先拿走再说。",
            preview: "鲸骨 +1 · 关系 −20 · 冲突",
            effects: { nativeFlags: { contact: true, conflict: true }, nativeRelation: -20, res: { whaleBone: 1 } },
            text: "你抓起飞快地退开。身后传来愤怒的喊声——他们记住了你的脸。"
          }
        ]
      },
      s_peak_ruins: {
        id: "s_peak_ruins", pool: "search", locations: ["peak"], once: true,
        kicker: "听潮顶 · 逛逛", title: "旧观测站",
        image: "assets/art/scenes/peak.webp",
        text: "风化的石墙后面露出一间半塌的观测站。墙上还挂着被雨泡过的纸，桌面只剩下一只空了的电池盒。",
        choices: [
          {
            id: "read", title: "翻看残存的记录", tone: "safe",
            desc: "把还能辨认的纸页和刻痕读一遍，记下电台的频率与潮汐记录。",
            preview: "线索「旧观测站记录」",
            effects: { clues: ["oldStation"] },
            text: "你记下了电台的频率和一段潮汐记录。这些纸虽然烂了大半，却还留着旧时代的声音。"
          },
          {
            id: "salvage", title: "带走还能用的金属", tone: "safe",
            desc: "桌脚和仪器外壳上还有几块没锈透的金属。",
            preview: "线索「旧观测站记录」 · 金属零件 +1",
            effects: { clues: ["oldStation"], res: { scrap: 1 } },
            text: "你拆下几块金属，也把能看清的记录记在了心里。"
          }
        ]
      },
      s_cave_tide: {
        id: "s_cave_tide", pool: "search", locations: ["cave"], once: true,
        kicker: "潮下洞 · 逛逛", title: "潮门下的钟声",
        image: "assets/art/scenes/underwater-cave.webp",
        text: "你在洞顶的水声里听见一个不属于潮汐的低频回响，像一口沉在水底的钟。石壁上有一道被磨得很圆的凹槽，潮水正从那里进出。",
        choices: [
          {
            id: "listen", title: "把耳朵贴近石壁", tone: "safe",
            desc: "记住潮水的节奏和石壁后的回声，回去对照屿民的传说。",
            preview: "线索「潮门传说」",
            effects: { clues: ["tideGateLegend"] },
            text: "那不是普通的潮声。你记住了那段节奏，也记住了石壁后那种像心跳一样的回响。"
          },
          {
            id: "bone", title: "从潮沟里带回一块鲸骨", tone: "safe",
            desc: "潮沟里卡着一小块鲸骨，已经磨得没有棱角。",
            preview: "线索「潮门传说」 · 鲸骨 +1",
            effects: { clues: ["tideGateLegend"], res: { whaleBone: 1 } },
            text: "你把鲸骨收好。它也许是从潮门另一侧被冲进来的。"
          }
        ]
      },
      p_campauto_final: {
        id: "p_campauto_final", pool: "project", once: true,
        kicker: "项目 · 营地自动化", title: "营地自己运转起来了",
        image: "assets/art/scenes/camp.webp",
        text: "水从集雨器滴进容器，渔网在潮水里轻轻起伏，菜圃和炊事台把日常的琐事接了过去。你终于可以腾出手来做别的事。",
        choices: [
          {
            id: "check", title: "检查每一个角落", tone: "safe",
            desc: "确认每处接头都牢靠，再在日志上写下这一笔。",
            preview: "营地自动化项目完成",
            effects: { flags: { campAutomationVerified: true } },
            text: "每一条管线、每一处绳结都经得起一夜的风。你在日志上写下：营地自动化完成。"
          }
        ]
      },
      p_beacon_response: {
        id: "p_beacon_response", pool: "project", once: true,
        kicker: "项目 · 听潮信标", title: "海上的回声",
        image: "assets/art/scenes/peak.webp",
        text: "电台里传来一段很轻的杂音，随后是断续的人声。他们听见了，正在确认你的方位。",
        choices: [
          {
            id: "reply", title: "回应呼号", tone: "safe",
            desc: "按照旧军用手册里的格式回应，告诉他们岛上还有幸存者。",
            preview: "信号回应已记录",
            effects: { flags: { beaconAnswered: true } },
            text: "你重复了一遍呼号。杂音里传来一个短促的确认，然后对方开始询问潮位。"
          },
          {
            id: "listen", title: "先记下频率", tone: "safe",
            desc: "不急着暴露位置，先把对方使用的频率和潮位记下来。",
            preview: "信号回应已记录",
            effects: { flags: { beaconAnswered: true } },
            text: "你在日志里记下频率、潮位与响应的间隔。下一次联络，你会准备得更充分。"
          }
        ]
      },
      p_newboat_voyage: {
        id: "p_newboat_voyage", pool: "project", once: true,
        kicker: "项目 · 新舟", title: "潮门试航",
        image: "assets/art/scenes/reef.webp",
        text: "新舟离开礁石滩，船底擦过潮门的水线。它没有散架，也没有被潮水推回去，只是静静地浮在水面上，像在等你决定。",
        choices: [
          {
            id: "back", title: "先把它拖回岸边", tone: "safe",
            desc: "记下这次试航的潮位，再回来准备下一次。",
            preview: "新舟试航完成",
            effects: { flags: { newboatTrialDone: true } },
            text: "你把船拖回礁石滩，把潮位和风向写进海图。它已经能浮起来，接下来只是时间和准备。"
          },
          {
            id: "sail", title: "沿着潮线再走一段", tone: "risky",
            desc: "你握紧桨，让新舟顺着潮水多走了一小段。",
            preview: "新舟试航完成 · 风险",
            effects: { flags: { newboatTrialDone: true } },
            text: "艇首稳稳切开水面。远处传来大陆方向的浪声，但你没有再往前。"
          }
        ]
      },
      p_tidepact_final: {
        id: "p_tidepact_final", pool: "project", once: true,
        kicker: "项目 · 潮汐之约", title: "归潮之约",
        image: "assets/art/scenes/peak.webp",
        text: "听潮台上，屿民把贝壳和鲸骨摆成一圈。年长的守潮人把一块刻着潮纹的木牌放在你手里。",
        choices: [
          {
            id: "seal", title: "把名字刻在听潮台", tone: "safe",
            desc: "在石阵的一角刻下你的名字，也接受归潮之约。",
            preview: "屿民联盟成立",
            effects: { flags: { pactSealed: true } },
            text: "石屑落在脚边。名字刻进石阵的那一刻，你听见潮谷的方向传来一阵很远的号角声。"
          }
        ]
      },
      p_ironwhale_awake: {
        id: "p_ironwhale_awake", pool: "project", once: true,
        kicker: "项目 · 铁鲸", title: "铁鲸醒来",
        image: "assets/art/scenes/underwater-cave.webp",
        text: "低鸣从洞底升起，金属外壳上浮起一层细密的气泡。那只沉在水下的铁鲸，第一次随着你的操作转动了它的鳍。",
        choices: [
          {
            id: "dive", title: "握紧操纵杆", tone: "risky",
            desc: "再下潜一寸，确认它真的能带你穿过潮门。",
            preview: "铁鲸试潜完成",
            effects: { flags: { ironWhaleAwake: true } },
            text: "水流从舱壁两侧滑过。你看见潮门的轮廓在灯光里展开，又慢慢退远。"
          }
        ]
      }
    }
  };

  // P2：出身专属配方在第 2 天起开放（设计稿 6.9）。
  for (const recipe of Object.values(DATA.recipes)) {
    if (recipe.origin && recipe.minDay === undefined) recipe.minDay = 2;
  }

  if (typeof module === "object" && module.exports) {
    try {
      require("./full-content.js").install(DATA);
      DATA.__fullContentInstalled = true;
    } catch (err) { /* 浏览器由独立脚本安装；Node 端保留显式错误 */ }
  }
  if (typeof module === "object" && module.exports) module.exports = DATA;
  root.GAME_DATA = DATA;
})(typeof globalThis !== "undefined" ? globalThis : this);
