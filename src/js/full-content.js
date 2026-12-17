/* 自动生成：tools/build_full_content.py；事件设计以 docs/07 的事件表为准。
 * 172 个完整版事件节点；其中 10 个已有旧事件原型，标记 legacyAlias，由旧事件逻辑处理。
 */
(function (root) {
  "use strict";
  const EVENTS = [
  {
    "id": "EV-D01",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "日常随机",
    "title": "暴雨将至",
    "image": "assets/art/scenes/camp.webp",
    "text": "暴雨将至。加固营地/耗木材或硬扛；有居所无消耗。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D01_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D01_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D02",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "日常随机",
    "title": "夜半发热",
    "image": "assets/art/scenes/camp.webp",
    "text": "夜半发热。草药/抗生素/硬扛；没有药时可能生病。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D02_done": true
          },
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D02_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D03",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "日常随机",
    "title": "荆棘划伤",
    "image": "assets/art/scenes/camp.webp",
    "text": "荆棘划伤。清水/绷带/草药；负伤或避免负伤。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D03_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D03_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D04",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "日常随机",
    "title": "林间兽踪",
    "image": "assets/art/scenes/camp.webp",
    "text": "林间兽踪。避开/循迹追猎；检查陷阱或获得肉皮。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D04_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D04_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D05",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "日常随机",
    "title": "陌生果丛",
    "image": "assets/art/scenes/camp.webp",
    "text": "陌生果丛。只采认识的/试吃；可能食物中毒。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D05_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D05_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D06",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "退潮的礼物",
    "image": "assets/art/scenes/reef.webp",
    "text": "退潮的礼物。捡鱼贝、翻石找金属或观察潮池；有滑倒/划伤风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D06_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D06_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D07",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "旧船残片",
    "image": "assets/art/events/wrecked-boat.webp",
    "text": "旧船残片。拆木料/取金属零件/找电线；不同收获与风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 5
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D07_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D07_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D08",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "被啃过的粮袋",
    "image": "assets/art/scenes/camp.webp",
    "text": "被啃过的粮袋。烟雾驱虫/转移/丢弃；粮食损失或中毒风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D08_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D08_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D09",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "白蚁与横梁",
    "image": "assets/art/scenes/camp.webp",
    "text": "白蚁与横梁。用陶土/草木灰处理、换木料或忽略；建筑耐久下降。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D09_done": true
          },
          "clues": [
            "clayVein"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D09_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "clayVein"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D10",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "雨后的菌环",
    "image": "assets/art/scenes/camp.webp",
    "text": "雨后的菌环。辨认/采集/试吃/留给屿民；食物或中毒。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "requiresWeather": [
        "rain",
        "storm"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D10_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D10_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D11",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "咸潮",
    "image": "assets/art/scenes/camp.webp",
    "text": "咸潮。取盐/洗盐/引水；淡水污染或获得盐。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D11_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D11_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D12",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "夜半的脚印",
    "image": "assets/art/scenes/camp.webp",
    "text": "夜半的脚印。追踪/加固/设陷阱；原住民/野兽线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D12_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D12_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D13",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "海龟的沙坑",
    "image": "assets/art/scenes/camp.webp",
    "text": "海龟的沙坑。保护、取卵或告诉阿汐；屿民好感和食物。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": [
        "spring",
        "summer"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D13_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D13_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D14",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "蜂巢",
    "image": "assets/art/scenes/camp.webp",
    "text": "蜂巢。烟熏取蜜/冒险摘取/避开；糖分与蜇伤。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D14_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D14_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D15",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "磨刀石",
    "image": "assets/art/scenes/camp.webp",
    "text": "磨刀石。打磨工具或搬回研究；工具强化/科技线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D15_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D15_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D16",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "旧站日志",
    "image": "assets/art/scenes/peak.webp",
    "text": "旧站日志。阅读/交给澜婆/毁掉；信号线、旧站线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D16_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D16_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D17",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "铁锈与电线",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "铁锈与电线。拆金属、修电台或保留；信号/铁鲸零件。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D17_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D17_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D18",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "发酵的果酒",
    "image": "assets/art/scenes/camp.webp",
    "text": "发酵的果酒。喝/用来交易/当药用；压力、中毒或信任。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D18_done": true
          },
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D18_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D19",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "蚊群",
    "image": "assets/art/scenes/camp.webp",
    "text": "蚊群。生烟/草药/硬扛；发热风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D19_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D19_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D20",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "远方的汽笛",
    "image": "assets/art/scenes/reef.webp",
    "text": "远方的汽笛。听/辨认/点火回应；信号线、归潮号传闻。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "requiresWeather": [
        "fog"
      ],
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D20_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D20_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D21",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "月光鱼汛",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "月光鱼汛。多钓/放过/记下；渔获、收集、铁鲸线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D21_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D21_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D22",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "岩缝里的金属",
    "image": "assets/art/scenes/camp.webp",
    "text": "岩缝里的金属。凿取/标记/放弃；金属零件与坠崖风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D22_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D22_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D23",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "藤蔓迷宫",
    "image": "assets/art/scenes/valley.webp",
    "text": "藤蔓迷宫。探索/退回/砍开；溪谷线索与迷路风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D23_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D23_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D24",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "鲸歌之夜",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "鲸歌之夜。聆听/记录/循声；阿汐、铁鲸、隐藏线。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D24_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D24_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D25",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "潮沟拾贝",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮沟拾贝。拾贝/挖泥/休整；食物、陶土、贝壳。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D25_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D25_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D26",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "失窃的绳结",
    "image": "assets/art/scenes/camp.webp",
    "text": "失窃的绳结。寻找/怀疑屿民/修补；误会、偷窃或和解。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D26_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D26_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D27",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "风暴后的木箱",
    "image": "assets/art/events/wrecked-boat.webp",
    "text": "风暴后的木箱。打开/撬开/交给屿民；补给、种子、风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "requiresWeather": [
        "storm",
        "typhoon"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D27_done": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D27_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D28",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "海鸟的礼物",
    "image": "assets/art/scenes/camp.webp",
    "text": "海鸟的礼物。检查鸟巢/跟随/留下；种子、金属、预兆。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D28_done": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D28_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D29",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "树皮下的药香",
    "image": "assets/art/scenes/camp.webp",
    "text": "树皮下的药香。采药/研究/带走整株；草药、药圃线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D29_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D29_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D30",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "倒下的枯树",
    "image": "assets/art/scenes/camp.webp",
    "text": "倒下的枯树。伐木/只取枝条/搬回；木料、工具损耗、隐蔽危险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D30_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D30_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D31",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "潮声中的低语",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "潮声中的低语。跟随/返回/告诉阿汐；铁鲸/潮门线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D31_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D31_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D32",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "白蚁与旧图纸",
    "image": "assets/art/scenes/camp.webp",
    "text": "白蚁与旧图纸。辨认旧图纸/当燃料；修复信号/新舟线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D32_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D32_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D33",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "夜雨里的火光",
    "image": "assets/art/scenes/camp.webp",
    "text": "夜雨里的火光。查看/守夜/灭火；陌生人、偷火者或火灾。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D33_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D33_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D34",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "海边的旧木牌",
    "image": "assets/art/scenes/reef.webp",
    "text": "海边的旧木牌。读取/挖出/收起；归潮号、旧船、信号线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D34_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D34_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D35",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "湿柴堆",
    "image": "assets/art/scenes/camp.webp",
    "text": "湿柴堆。烘干/换柴/硬烧；火种成本与失败风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D35_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D35_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-D36",
    "pool": "daily",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "日常随机",
    "title": "野蜂与花蜜",
    "image": "assets/art/scenes/camp.webp",
    "text": "野蜂与花蜜。收取/追踪/留给屿民；蜂蜜/药引。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-D36_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-D36_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W01",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 春",
    "title": "春雨润物",
    "image": "assets/art/scenes/valley.webp",
    "text": "春雨润物。播种、采花、采药额外收益；溪谷水量增加。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "spring",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W01_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W01_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W02",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 春，暴雨后",
    "title": "春汛山洪",
    "image": "assets/art/scenes/valley.webp",
    "text": "春汛山洪。菜圃/潮谷受淹；加固/排水/搬运/向屿民报警。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "spring",
      "requiresWeather": [
        "rain",
        "storm"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W02_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W02_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W03",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 春，大雾",
    "title": "春雾回潮",
    "image": "assets/art/scenes/reef.webp",
    "text": "春雾回潮。海上行动受限；搜查/屿民接触概率上升。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "spring",
      "requiresWeather": [
        "fog"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W03_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W03_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W04",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 春",
    "title": "花汛",
    "image": "assets/art/scenes/camp.webp",
    "text": "花汛。野果/种子/花蜜事件；与阿汐交换。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "spring",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W04_done": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W04_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W05",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 夏",
    "title": "盛夏酷热",
    "image": "assets/art/scenes/camp.webp",
    "text": "盛夏酷热。饮水需求+1/天；遮阴/休息/避开正午。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W05_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W05_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W06",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 夏，连续晴",
    "title": "伏旱",
    "image": "assets/art/scenes/valley.webp",
    "text": "伏旱。集雨器/溪谷产量下降；引水/找井/迁就。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "requiresWeather": [
        "clear",
        "drought"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W06_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W06_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W07",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 夏/秋",
    "title": "台风逼近",
    "image": "assets/art/events/storm.webp",
    "text": "台风逼近。加固设备、收帆/查菜圃；风暴后打捞旧船残片。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": [
        "summer",
        "autumn"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W07_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W07_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W08",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 夏",
    "title": "赤潮",
    "image": "assets/art/scenes/camp.webp",
    "text": "赤潮。鱼获有毒风险；净水/检测/转用菜圃。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W08_done": true
          },
          "clues": [
            "reefNet"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W08_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "reefNet"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W09",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 秋",
    "title": "秋潮鱼汛",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "秋潮鱼汛。钓鱼成功率+；触发鱼群/铁鲸线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W09_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W09_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W10",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 秋",
    "title": "候鸟迁徙",
    "image": "assets/art/scenes/camp.webp",
    "text": "候鸟迁徙。羽毛/种子/预兆；望远镜/身体观察事件。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W10_done": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W10_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W11",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 秋",
    "title": "秋收祭",
    "image": "assets/art/scenes/camp.webp",
    "text": "秋收祭。与屿民交换收成/共同庆祝；关系事件。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W11_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W11_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W12",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 秋末",
    "title": "早霜",
    "image": "assets/art/scenes/camp.webp",
    "text": "早霜。作物/菜圃减产；抢收/覆盖/改用干粮。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W12_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W12_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W13",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 冬",
    "title": "第一场雪",
    "image": "assets/art/scenes/reef.webp",
    "text": "第一场雪。寒潮开始；保暖/柴火/疾病事件。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "winter",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W13_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W13_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W14",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 冬",
    "title": "鲸眠月",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "鲸眠月。屿民禁忌；不可取鲸骨；铁鲸低语/隐藏事件。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "winter",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W14_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W14_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W15",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 秋末/冬",
    "title": "风暴潮",
    "image": "assets/art/scenes/valley.webp",
    "text": "风暴潮。海水倒灌营地/潮谷；救援项目受损。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": [
        "autumn",
        "winter"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W15_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W15_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-W16",
    "pool": "weather",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "天气与环境 · 任意，后段",
    "title": "大雾封海",
    "image": "assets/art/scenes/reef.webp",
    "text": "大雾封海。海上行动暂停；搜索/接触/信号受阻或反转。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-W16_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-W16_done": true
          },
          "res": {
            "wood": 1,
            "fiber": 1
          }
        },
        "failEffects": {
          "damage": 4
        }
      }
    ]
  },
  {
    "id": "EV-M01",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "主线 · 第 4 天",
    "title": "搁浅的旧船",
    "image": "assets/art/events/wrecked-boat.webp",
    "text": "搁浅的旧船。当前已有；搜刮表层/撬底舱；旧站线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 4
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M01_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M01_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M02",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 14 天或 T1 完成",
    "title": "第一缕炊烟",
    "image": "assets/art/scenes/camp.webp",
    "text": "第一缕炊烟。进入自动化前的准备；选择营地发展/科技方向。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 14
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M02_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M02_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M03",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 发现溪谷",
    "title": "潮谷的炊烟",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮谷的炊烟。首次看到屿民村落；观察/拜访/隐藏。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresLocations": [
        "valley"
      ]
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M03_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M03_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M04",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 30 天前后",
    "title": "远方的汽笛",
    "image": "assets/art/scenes/camp.webp",
    "text": "远方的汽笛。听见船，但太远/雾中；背景叙事/信号目标。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 27
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M04_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M04_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M05",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 45 天前后",
    "title": "旧站的回音",
    "image": "assets/art/scenes/camp.webp",
    "text": "旧站的回音。旧电台第一次有杂音；需要零件/科技。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 42
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M05_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M05_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M06",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 60 天前后",
    "title": "第一场风暴",
    "image": "assets/art/scenes/camp.webp",
    "text": "第一场风暴。加固/救援项目；旧船残片/隐藏箱。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 57
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M06_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M06_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M07",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 91 天、每季",
    "title": "季风转页",
    "image": "assets/art/scenes/camp.webp",
    "text": "季风转页。换季；预告下一季、清点/选择准备方向。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 91
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M07_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M07_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M08",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 120 天前后",
    "title": "潮门初现",
    "image": "assets/art/scenes/reef.webp",
    "text": "潮门初现。发现潮门/暗流；需要屿民/海图/潮汐历。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 117
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M08_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M08_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M09",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 150 天前后",
    "title": "鲸歌",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "鲸歌。鲸歌/阿汐/铁鲸线索；鱼群异常。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 147
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M09_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M09_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M10",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 180 天",
    "title": "半年的火",
    "image": "assets/art/scenes/camp.webp",
    "text": "半年的火。回顾已建营地/关系；触发阶段对话与目标选择。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M10_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M10_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M11",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 210 天前后",
    "title": "听潮台的灯",
    "image": "assets/art/scenes/camp.webp",
    "text": "听潮台的灯。信号进度事件；需要信标/电台/信号镜。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 207
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M11_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M11_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M12",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 240 天前后，或钓鱼里程碑",
    "title": "铁鲸的低鸣",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "铁鲸的低鸣。铁鲸/潮下洞入口；潜航/打捞。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 237
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M12_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M12_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M13",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 270 天前后",
    "title": "寒潮前夜",
    "image": "assets/art/scenes/camp.webp",
    "text": "寒潮前夜。最终季节准备；伐木/加固/药品/贸易。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 267
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M13_done": true
          },
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M13_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M14",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 300 天前后",
    "title": "归潮号的远影",
    "image": "assets/art/scenes/reef.webp",
    "text": "归潮号的远影。年度归潮号/救援窗口；确认保底救援。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 297
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M14_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M14_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M15",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 330 天前后",
    "title": "屿民的邀请",
    "image": "assets/art/scenes/reef.webp",
    "text": "屿民的邀请。归潮祭；高信任可获引航/共祭。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 327
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M15_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M15_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M16",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 345 天前后",
    "title": "最后一场风暴",
    "image": "assets/art/events/storm.webp",
    "text": "最后一场风暴。救援项目/营地考验；台风/风暴潮。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 342
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M16_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M16_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M17",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 360 天",
    "title": "归潮前夜",
    "image": "assets/art/scenes/camp.webp",
    "text": "归潮前夜。最后的物资、关系、项目检查；可提前离岛。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 360
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M17_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M17_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M18",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 第 365 天",
    "title": "归潮日",
    "image": "assets/art/scenes/reef.webp",
    "text": "归潮日。终幕；选择已解锁救援方式；归潮号保底。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 365
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M18_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M18_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M19",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 每 10 天阶段/随机",
    "title": "周度·潮谷的鼓声",
    "image": "assets/art/scenes/reef.webp",
    "text": "周度·潮谷的鼓声。屿民节律、交易/祭潮/流言；潮势上升。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M19_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M19_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-M20",
    "pool": "main",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "主线 · 旧船/打捞后",
    "title": "周度·旧船的第二舱",
    "image": "assets/art/scenes/camp.webp",
    "text": "周度·旧船的第二舱。额外船舱/零件；技术/救援线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 5
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-M20_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-M20_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-N01",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "夜间",
    "title": "野兽夜袭",
    "image": "assets/art/scenes/camp.webp",
    "text": "野兽夜袭。火种降低风险；举火/投食/据守；失败受伤。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N01_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N01_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N02",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "夜间",
    "title": "春寒侵体",
    "image": "assets/art/scenes/camp.webp",
    "text": "春寒侵体。火/草薬/居所保暖；患病。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "spring",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N02_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N02_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N03",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "夜间",
    "title": "海漂物资",
    "image": "assets/art/scenes/camp.webp",
    "text": "海漂物资。漂流木/残骸/稀有零件；需要值守。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N03_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N03_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N04",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "火堆将熄",
    "image": "assets/art/scenes/camp.webp",
    "text": "火堆将熄。添柴/挡风/用备用火种；火灭风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "requiresWeather": [
        "rain",
        "storm",
        "typhoon"
      ],
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N04_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N04_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N05",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "粮袋的窸窣",
    "image": "assets/art/scenes/camp.webp",
    "text": "粮袋的窸窣。鼠/虫/偷食者；设陷阱/封存/节省。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N05_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N05_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N06",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "山那边的鼓声",
    "image": "assets/art/scenes/camp.webp",
    "text": "山那边的鼓声。远观/赴约/准备冲突；关系/知识。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N06_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N06_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N07",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "夜半来客",
    "image": "assets/art/scenes/camp.webp",
    "text": "夜半来客。屿民守夜/试探；交易/误会/冲突。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N07_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N07_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N08",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "兽瞳",
    "image": "assets/art/scenes/camp.webp",
    "text": "兽瞳。火/武器/陷阱/避让；野兽威胁与狩猎线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N08_done": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N08_done": true
          },
          "res": {
            "hide": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N09",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "铁鲸的低语",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "铁鲸的低语。梦/声呐/潮下洞；潜航线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N09_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N09_done": true
          },
          "res": {
            "hide": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-N10",
    "pool": "night",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "夜间",
    "title": "流星",
    "image": "assets/art/scenes/camp.webp",
    "text": "流星。许愿/记录/叫醒阿汐；压力、预兆、故事。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-N10_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-N10_done": true
          },
          "res": {
            "hide": 1
          }
        },
        "failEffects": {
          "damage": 5,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV01",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": true,
    "once": true,
    "kicker": "屿民",
    "title": "溪边的脚印",
    "image": "assets/art/scenes/valley.webp",
    "text": "溪边的脚印。观察、留食物、跟随或隐藏；首次接触。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresLocations": [
        "valley"
      ]
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV01_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV01_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV02",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "潮谷的炊烟",
    "image": "assets/art/scenes/valley.webp",
    "text": "潮谷的炊烟。拜访/远远观察；语言/交易入口。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresLocations": [
        "valley"
      ]
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV02_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV02_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV03",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "阿汐的贝壳",
    "image": "assets/art/scenes/valley.webp",
    "text": "阿汐的贝壳。归还/收藏/交换；信任与潮下线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV03_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV03_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV04",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "试礼",
    "image": "assets/art/scenes/valley.webp",
    "text": "试礼。帮农事、送药或完成狩猎试炼；提升关系。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV04_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV04_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV05",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "澜婆的草药",
    "image": "assets/art/scenes/valley.webp",
    "text": "澜婆的草药。学习草药/治疗屿民/交换药方。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV05_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV05_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV06",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "石生的石钉",
    "image": "assets/art/scenes/valley.webp",
    "text": "石生的石钉。修遗迹/取石/答应修石阵；石构/信任。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresLocations": [
        "peak"
      ]
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV06_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV06_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV07",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "岚的试猎",
    "image": "assets/art/scenes/valley.webp",
    "text": "岚的试猎。跟踪猎物/比试；通过或失礼。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV07_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV07_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV08",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "鲸眠月的禁忌",
    "image": "assets/art/scenes/valley.webp",
    "text": "鲸眠月的禁忌。尊重禁忌 or 取鲸骨；关系与死亡风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "winter",
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV08_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV08_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV09",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "失窃的鲸骨",
    "image": "assets/art/scenes/valley.webp",
    "text": "失窃的鲸骨。调查、怀疑、归还或隐瞒；冲突/和解。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "winter",
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV09_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV09_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV10",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "祭潮夜",
    "image": "assets/art/scenes/valley.webp",
    "text": "祭潮夜。参加、偷看、偷取；共祭/知识/敌意。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "autumn",
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV10_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV10_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV11",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "潮门传说",
    "image": "assets/art/scenes/valley.webp",
    "text": "潮门传说。听潮门与铁鲸的故事；解锁 N4。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV11_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV11_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV12",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "澜婆的旧船",
    "image": "assets/art/scenes/valley.webp",
    "text": "澜婆的旧船。旧船日志/电台线索；剧情解释。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV12_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV12_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV13",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "石生的石塔",
    "image": "assets/art/scenes/valley.webp",
    "text": "石生的石塔。修听潮台/石塔；信标/电台。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 20
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV13_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV13_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV14",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "潮谷的旱季",
    "image": "assets/art/scenes/valley.webp",
    "text": "潮谷的旱季。引水/分享水/交易；关系与科技。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "summer",
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV14_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV14_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV15",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "岚的挑战",
    "image": "assets/art/scenes/valley.webp",
    "text": "岚的挑战。决斗、猎场或道歉；敌对/和解。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV15_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV15_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV16",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "归还鲸骨",
    "image": "assets/art/scenes/valley.webp",
    "text": "归还鲸骨。归还/赔偿/道歉；修复关系。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV16_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV16_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV17",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "阿汐的海图",
    "image": "assets/art/scenes/valley.webp",
    "text": "阿汐的海图。获得海图碎片/潮下洞线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 20
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV17_done": true
          },
          "nativeRelation": 2,
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV17_done": true
          },
          "nativeRelation": 4,
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-NV18",
    "pool": "native",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "屿民",
    "title": "归潮号角",
    "image": "assets/art/scenes/valley.webp",
    "text": "归潮号角。屿民归潮祭/引航；E-R3/E-R1 前置。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 330,
      "requiresNativeFlags": {
        "contact": true
      },
      "requiresNativeRelationMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-NV18_done": true
          },
          "nativeRelation": 2
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-NV18_done": true
          },
          "nativeRelation": 4
        },
        "failEffects": {
          "nativeRelation": -2,
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-SOL01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 退役军人",
    "title": "旧军号",
    "image": "assets/art/scenes/camp.webp",
    "text": "旧军号。旧军号是退役军人专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "soldier",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-SOL01_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-SOL01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-SOL02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 退役军人",
    "title": "空哨位",
    "image": "assets/art/scenes/camp.webp",
    "text": "空哨位。空哨位是退役军人专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "soldier",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-SOL02_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-SOL02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-SOL03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 退役军人",
    "title": "不再沉默",
    "image": "assets/art/scenes/camp.webp",
    "text": "不再沉默。不再沉默是退役军人专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "soldier",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-SOL03_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-SOL03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-SOL04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 退役军人",
    "title": "归队",
    "image": "assets/art/scenes/camp.webp",
    "text": "归队。归队是退役军人专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "soldier",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-SOL04_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-SOL04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-HUN01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 猎人",
    "title": "白角的蹄印",
    "image": "assets/art/scenes/camp.webp",
    "text": "白角的蹄印。白角的蹄印是猎人专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "hunter",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-HUN01_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-HUN01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-HUN02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 猎人",
    "title": "猎场试炼",
    "image": "assets/art/scenes/camp.webp",
    "text": "猎场试炼。猎场试炼是猎人专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "hunter",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-HUN02_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-HUN02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-HUN03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 猎人",
    "title": "山君的面",
    "image": "assets/art/scenes/camp.webp",
    "text": "山君的面。山君的面是猎人专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "hunter",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-HUN03_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-HUN03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-HUN04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 猎人",
    "title": "群山的认可",
    "image": "assets/art/scenes/camp.webp",
    "text": "群山的认可。群山的认可是猎人专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "hunter",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-HUN04_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-HUN04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-DOC01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 医生",
    "title": "旧站病历",
    "image": "assets/art/scenes/camp.webp",
    "text": "旧站病历。旧站病历是医生专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "doctor",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-DOC01_done": true,
            "origin_story": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-DOC01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-DOC02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 医生",
    "title": "潮谷热病",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮谷热病。潮谷热病是医生专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "doctor",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-DOC02_done": true,
            "origin_story": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-DOC02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-DOC03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 医生",
    "title": "药与誓言",
    "image": "assets/art/scenes/camp.webp",
    "text": "药与誓言。药与誓言是医生专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "doctor",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-DOC03_done": true,
            "origin_story": true
          },
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-DOC03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-DOC04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 医生",
    "title": "白帆号的回信",
    "image": "assets/art/scenes/camp.webp",
    "text": "白帆号的回信。白帆号的回信是医生专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "doctor",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-DOC04_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-DOC04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FISH01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 渔夫",
    "title": "鱼腹铜牌",
    "image": "assets/art/scenes/camp.webp",
    "text": "鱼腹铜牌。鱼腹铜牌是渔夫专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "fisher",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FISH01_done": true,
            "origin_story": true
          },
          "clues": [
            "reefNet"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FISH01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "reefNet"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FISH02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 渔夫",
    "title": "海底钟声",
    "image": "assets/art/scenes/camp.webp",
    "text": "海底钟声。海底钟声是渔夫专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "fisher",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FISH02_done": true,
            "origin_story": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FISH02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FISH03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 渔夫",
    "title": "鲸歌",
    "image": "assets/art/scenes/camp.webp",
    "text": "鲸歌。鲸歌是渔夫专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "fisher",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FISH03_done": true,
            "origin_story": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FISH03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FISH04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 渔夫",
    "title": "潜航者",
    "image": "assets/art/scenes/camp.webp",
    "text": "潜航者。潜航者是渔夫专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "fisher",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FISH04_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FISH04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-STONE01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 石匠",
    "title": "岛心石纹",
    "image": "assets/art/scenes/camp.webp",
    "text": "岛心石纹。岛心石纹是石匠专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "stonecutter",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-STONE01_done": true,
            "origin_story": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-STONE01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-STONE02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 石匠",
    "title": "听潮石心",
    "image": "assets/art/scenes/camp.webp",
    "text": "听潮石心。听潮石心是石匠专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "stonecutter",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-STONE02_done": true,
            "origin_story": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-STONE02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-STONE03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 石匠",
    "title": "石阵之光",
    "image": "assets/art/scenes/camp.webp",
    "text": "石阵之光。石阵之光是石匠专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "stonecutter",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-STONE03_done": true,
            "origin_story": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-STONE03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-STONE04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 石匠",
    "title": "石匠的铭文",
    "image": "assets/art/scenes/camp.webp",
    "text": "石匠的铭文。石匠的铭文是石匠专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "stonecutter",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-STONE04_done": true,
            "origin_story": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-STONE04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FARM01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 农夫",
    "title": "漂来的种子",
    "image": "assets/art/scenes/camp.webp",
    "text": "漂来的种子。漂来的种子是农夫专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "farmer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FARM01_done": true,
            "origin_story": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FARM01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FARM02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 农夫",
    "title": "潮谷旱田",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮谷旱田。潮谷旱田是农夫专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "farmer",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FARM02_done": true,
            "origin_story": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FARM02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FARM03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 农夫",
    "title": "越冬的麦",
    "image": "assets/art/scenes/camp.webp",
    "text": "越冬的麦。越冬的麦是农夫专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "farmer",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FARM03_done": true,
            "origin_story": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FARM03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-FARM04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 农夫",
    "title": "丰收的归潮",
    "image": "assets/art/scenes/camp.webp",
    "text": "丰收的归潮。丰收的归潮是农夫专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "farmer",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-FARM04_done": true,
            "origin_story": true
          },
          "clues": [
            "wildSeed"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-FARM04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "wildSeed"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-EXP01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 探险家",
    "title": "断海图",
    "image": "assets/art/scenes/camp.webp",
    "text": "断海图。断海图是探险家专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "explorer",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-EXP01_done": true,
            "origin_story": true
          },
          "clues": [
            "tideChart"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-EXP01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "tideChart"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-EXP02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 探险家",
    "title": "林间小径",
    "image": "assets/art/scenes/camp.webp",
    "text": "林间小径。林间小径是探险家专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "explorer",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-EXP02_done": true,
            "origin_story": true
          },
          "clues": [
            "jungleTrail"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-EXP02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "jungleTrail"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-EXP03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 探险家",
    "title": "潮门之外",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮门之外。潮门之外是探险家专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "explorer",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-EXP03_done": true,
            "origin_story": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-EXP03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-EXP04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 探险家",
    "title": "失落的航线",
    "image": "assets/art/scenes/camp.webp",
    "text": "失落的航线。失落的航线是探险家专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "explorer",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-EXP04_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-EXP04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-BUT01",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 屠夫",
    "title": "搁浅的鲸落",
    "image": "assets/art/scenes/camp.webp",
    "text": "搁浅的鲸落。搁浅的鲸落是屠夫专属故事线的第 1 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "butcher",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-BUT01_done": true,
            "origin_story": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-BUT01_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-BUT02",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 屠夫",
    "title": "岚的试猎",
    "image": "assets/art/scenes/camp.webp",
    "text": "岚的试猎。岚的试猎是屠夫专属故事线的第 2 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "butcher",
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-BUT02_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-BUT02_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-BUT03",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 屠夫",
    "title": "寒夜里的汤",
    "image": "assets/art/scenes/camp.webp",
    "text": "寒夜里的汤。寒夜里的汤是屠夫专属故事线的第 3 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "butcher",
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-BUT03_done": true,
            "origin_story": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-BUT03_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          }
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-O-BUT04",
    "pool": "origin",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "出身 · 屠夫",
    "title": "鲸落归海",
    "image": "assets/art/scenes/camp.webp",
    "text": "鲸落归海。鲸落归海是屠夫专属故事线的第 4 个节点，与你的救援与结局相关。。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "origin": "butcher",
      "dayMin": 270
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-O-BUT04_done": true,
            "origin_story": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-O-BUT04_done": true,
            "origin_story": true
          },
          "res": {
            "wood": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 4
        }
      }
    ]
  },
  {
    "id": "EV-R01",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "旧船日志",
    "image": "assets/art/scenes/peak.webp",
    "text": "旧船日志。找到“听潮台”和旧站线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 4
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R01_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R01_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R02",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "听潮台的锈门",
    "image": "assets/art/scenes/camp.webp",
    "text": "听潮台的锈门。清理遗迹、石阵机制；需石匠/遗迹测绘。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 20,
      "requiresLocations": [
        "peak"
      ]
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R02_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R02_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R03",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "电台的骨架",
    "image": "assets/art/scenes/camp.webp",
    "text": "电台的骨架。取走旧电台、金属零件、天线材料。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R03_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R03_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R04",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "第一声呼叫",
    "image": "assets/art/scenes/camp.webp",
    "text": "第一声呼叫。选择频率/内容；可能吸引回应或风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 45
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R04_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R04_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R05",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "海上的回音",
    "image": "assets/art/scenes/camp.webp",
    "text": "海上的回音。船/电台回应；根据出身显示不同接收方。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 75
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R05_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R05_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R06",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "龙骨的秘密",
    "image": "assets/art/scenes/camp.webp",
    "text": "龙骨的秘密。打捞旧龙骨，选择保留/拆解。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 30
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R06_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R06_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R07",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "新舟的骨架",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "新舟的骨架。拼接船壳、消耗木材/鲸骨/线材。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 45
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R07_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R07_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R08",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "桨与帆",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "桨与帆。帆布/纤维/鲸骨桨；手艺/科技检查。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R08_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R08_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R09",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "潮门试航",
    "image": "assets/art/scenes/reef.webp",
    "text": "潮门试航。天气/潮汐历检查；提前救援窗口。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 90
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R09_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R09_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R10",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "潮门的低语",
    "image": "assets/art/scenes/reef.webp",
    "text": "潮门的低语。了解潮门规律；阿汐/澜婆/海图。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 75
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R10_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R10_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R11",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "潮谷的第一面",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮谷的第一面。初次接触；可影响后续救援支持。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 15
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R11_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R11_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R12",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "听潮台共祭",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "听潮台共祭。共祭/信任/鲸歌；解锁 N5。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R12_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R12_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R13",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "独木舟的邀请",
    "image": "assets/art/scenes/reef.webp",
    "text": "独木舟的邀请。接受独木舟/归潮引航；提前/终幕救援。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R13_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R13_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R14",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "潜航的许可",
    "image": "assets/art/scenes/camp.webp",
    "text": "潜航的许可。是否取得澜婆/阿汐许可；强行 vs 尊重。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 120
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R14_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R14_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R15",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "潮下洞",
    "image": "assets/art/scenes/camp.webp",
    "text": "潮下洞。找到入口/打捞/潜水；进入沉船湾。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R15_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R15_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R16",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "铁鲸的心跳",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "铁鲸的心跳。修复/唤醒铁鲸；金属/鲸骨/技术。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 210
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R16_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R16_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R17",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "试潜",
    "image": "assets/art/scenes/camp.webp",
    "text": "试潜。尝试浮出；成功/事故/死亡风险。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 240
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R17_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R17_done": true
          },
          "res": {
            "scrap": 1
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R18",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "归潮号",
    "image": "assets/art/scenes/reef.webp",
    "text": "归潮号。归潮号到达；终幕默认救援。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 365
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R18_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R18_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R19",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "离岛窗口",
    "image": "assets/art/scenes/reef.webp",
    "text": "离岛窗口。路线完成后选择离开或等待归潮日。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 300
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R19_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R19_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-R20",
    "pool": "rescue",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "救援链",
    "title": "归潮日选择",
    "image": "assets/art/scenes/camp.webp",
    "text": "归潮日选择。选择可用救援结局；汇总故事/关系/出身。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 365
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-R20_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-R20_done": true
          },
          "res": {
            "scrap": 1
          }
        },
        "failEffects": {
          "stress": 5
        }
      }
    ]
  },
  {
    "id": "EV-C01",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "鱼群异常",
    "image": "assets/art/scenes/reef.webp",
    "text": "鱼群异常。潮下声呐/鱼群迁徙线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualFishing": 100
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C01_done": true
          },
          "clues": [
            "reefNet"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C01_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "reefNet"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C02",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "海底钟声",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "海底钟声。铁鲸低鸣；潮下洞线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualFishing": 500
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C02_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C02_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C03",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "潜航者",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "潜航者。钓鱼藏线核心；铁鲸项目入口。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualFishing": 1000
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C03_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C03_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C04",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "海图全鱼",
    "image": "assets/art/scenes/reef.webp",
    "text": "海图全鱼。阿汐/澜婆认可；海图/潮门知识。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C04_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C04_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C05",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "兽径变密",
    "image": "assets/art/scenes/camp.webp",
    "text": "兽径变密。白角/兽王线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualHunting": 50
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C05_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C05_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C06",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "白角的注视",
    "image": "assets/art/scenes/camp.webp",
    "text": "白角的注视。猎人出身线/屿民试猎。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualHunting": 200
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C06_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C06_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C07",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "山君试炼",
    "image": "assets/art/scenes/camp.webp",
    "text": "山君试炼。兽王/群山认可；特殊结局尾声。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "manualHunting": 500
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C07_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C07_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C08",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "群山名录",
    "image": "assets/art/scenes/camp.webp",
    "text": "群山名录。猎人/屿民/营地加成。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 150
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C08_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C08_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C09",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "百里搜查",
    "image": "assets/art/scenes/peak.webp",
    "text": "百里搜查。隐藏地点/旧站线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "searches": 10
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C09_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C09_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C10",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "潮谷的暗号",
    "image": "assets/art/scenes/reef.webp",
    "text": "潮谷的暗号。屿民/潮门/海图线索。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "searches": 50
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C10_done": true
          },
          "clues": [
            "valleyClimb"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C10_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "valleyClimb"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C11",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "万壑回声",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "万壑回声。潮下洞/旧站真相。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "searches": 100
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C11_done": true
          },
          "clues": [
            "oldStation"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C11_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "oldStation"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C12",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "草药图鉴",
    "image": "assets/art/scenes/camp.webp",
    "text": "草药图鉴。药圃/医生线。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 120
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C12_done": true
          },
          "clues": [
            "herbLore"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C12_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "herbLore"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C13",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "百锅之味",
    "image": "assets/art/scenes/camp.webp",
    "text": "百锅之味。宴会/屠夫线/营养。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "cooking": 100
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C13_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C13_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C14",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "百炼之器",
    "image": "assets/art/scenes/camp.webp",
    "text": "百炼之器。石匠/工艺/项目加成。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "crafts": 100
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C14_done": true
          },
          "clues": [
            "stoneCraft"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C14_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "stoneCraft"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C15",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "长夜之灯",
    "image": "assets/art/scenes/camp.webp",
    "text": "长夜之灯。火种/屿民传说/夜袭。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 2,
      "requiresCounter": {
        "fireLights": 100
      }
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C15_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C15_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C16",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "潮沟的秘密",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "潮沟的秘密。贝壳/潮下洞/隐藏物品。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 60
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C16_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C16_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C17",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "潮下洞的入口",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "潮下洞的入口。解锁铁鲸线。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 90
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C17_done": true
          },
          "clues": [
            "dredgeHook"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C17_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "dredgeHook"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C18",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "借火者的传说",
    "image": "assets/art/scenes/camp.webp",
    "text": "借火者的传说。图鉴/成就/隐藏对话。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 180
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C18_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C18_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C19",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "鲸落",
    "image": "assets/art/scenes/underwater-cave.webp",
    "text": "鲸落。鲸落/屿民禁忌/特殊结局资源。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "season": "winter",
      "dayMin": 2
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C19_done": true
          },
          "clues": [
            "tideGateLegend"
          ]
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C19_done": true
          },
          "res": {
            "wood": 2
          },
          "clues": [
            "tideGateLegend"
          ]
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  },
  {
    "id": "EV-C20",
    "pool": "collection",
    "fullEvent": true,
    "legacyAlias": false,
    "once": true,
    "kicker": "收集与隐藏",
    "title": "归潮的秘密",
    "image": "assets/art/scenes/camp.webp",
    "text": "归潮的秘密。终幕额外对话/回声；不替代救援。潮声在远处起落，你得决定怎么做。",
    "requires": {
      "dayMin": 330
    },
    "choices": [
      {
        "id": "safe",
        "title": "谨慎处理",
        "tone": "safe",
        "desc": "先按最稳妥的方式处理，优先保证营地与同伴的安全。",
        "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
        "effects": {
          "flags": {
            "EV-C20_done": true
          }
        }
      },
      {
        "id": "bold",
        "title": "主动尝试",
        "tone": "risky",
        "chance": 0.65,
        "desc": "主动迈出一步，争取更大的线索或收获；失败会付出代价。",
        "preview": "成功获得额外收获；失败会付出代价",
        "risk": "失败：压力/体力或关系受损",
        "effects": {
          "flags": {
            "EV-C20_done": true
          },
          "res": {
            "wood": 2
          }
        },
        "failEffects": {
          "stress": 3
        }
      }
    ]
  }
];
  const GROUPS = {"daily": 36, "weather": 16, "main": 20, "night": 10, "native": 18, "origin": 32, "rescue": 20, "collection": 20};
  const content = {
    events: EVENTS,
    groups: GROUPS,
    install(DATA) {
      if (!DATA.storyEvents) DATA.storyEvents = {};
      DATA.fullEvents = {};
      DATA.fullEventGroups = { ...GROUPS };
      for (const ev of EVENTS) {
        DATA.fullEvents[ev.id] = ev;
        DATA.storyEvents[ev.id] = ev;
      }
      return DATA;
    }
  };
  if (typeof module === "object" && module.exports) module.exports = content;
  root.IslandFullContent = content;
  if (root.GAME_DATA && !root.GAME_DATA.__fullContentInstalled) {
    content.install(root.GAME_DATA);
    root.GAME_DATA.__fullContentInstalled = true;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
