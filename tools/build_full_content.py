#!/usr/bin/env python3
"""从 docs/07 的事件表生成 172 个完整版事件节点到 src/js/full-content.js。

设计稿中的表格是事实源；生成的事件使用统一的 2 选项模板：
安全选项推进故事并给少量线索/关系，冒险选项带成功率与失败代价。
这保证所有节点的触发条件、选项、效果和图片引用在运行时都存在。
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOC = ROOT / "docs" / "07-full-version-content-design.md"
OUT = ROOT / "src" / "js" / "full-content.js"

ORIGIN_IDS = {
    "退役军人": ("soldier", "SOL"),
    "猎人": ("hunter", "HUN"),
    "医生": ("doctor", "DOC"),
    "渔夫": ("fisher", "FISH"),
    "石匠": ("stonecutter", "STONE"),
    "农夫": ("farmer", "FARM"),
    "探险家": ("explorer", "EXP"),
    "屠夫": ("butcher", "BUT"),
}

LEGACY_ALIASES = {
    "EV-D01", "EV-D02", "EV-D03", "EV-D04", "EV-D05",
    "EV-M01", "EV-N01", "EV-N02", "EV-N03", "EV-NV01",
}

CATEGORY_LABELS = {
    "daily": "日常随机", "weather": "天气与环境", "main": "主线与阶段",
    "night": "夜间", "native": "屿民", "origin": "出身",
    "rescue": "救援链", "collection": "收集与隐藏",
}

CLUE_HINTS = [
    ("林间小径|丛林|藤蔓|树林", "jungleTrail"),
    ("溪谷|梯田|潮谷", "valleyClimb"),
    ("听潮台|旧站|观测站", "oldStation"),
    ("打捞|沉船|海底|潮下洞", "dredgeHook"),
    ("鲸|潮门|铁鲸", "tideGateLegend"),
    ("草药|药", "herbLore"),
    ("石阵|石塔|石构|石", "stoneCraft"),
    ("鲸骨|鲸落", "whaleCraft"),
    ("潮汐历|海图|潮门", "tideChart"),
    ("种子|田地|农", "wildSeed"),
    ("陶土|泥", "clayVein"),
    ("渔网|鱼", "reefNet"),
]


def parse_tables():
    text = DOC.read_text(encoding="utf-8")
    lines = text.splitlines()
    result = {}

    def rows_after(heading):
        start = next(i for i, line in enumerate(lines) if line.strip().startswith("### 7.") and heading in line)
        rows = []
        for line in lines[start + 1:]:
            if line.startswith("### ") or line.startswith("## "):
                break
            if not line.strip().startswith("|"):
                continue
            cells = [c.strip() for c in line.strip().strip("|").split("|")]
            if not cells or cells[0].startswith("---") or cells[0] in ("ID", "出身"):
                continue
            rows.append(cells)
        return rows

    for key, heading in [
        ("daily", "7.2"), ("weather", "7.3"), ("main", "7.4"),
        ("night", "7.5"), ("native", "7.6"), ("rescue", "7.8"),
        ("collection", "7.9"),
    ]:
        result[key] = rows_after(heading)
    result["origin"] = rows_after("7.7")
    return result


def clean_title(title: str) -> str:
    return re.sub(r"[（(]当前已有[）)]", "", title).strip()


def seasons_in(text: str):
    found = []
    for char, key in [("春", "spring"), ("夏", "summer"), ("秋", "autumn"), ("冬", "winter")]:
        if char in text:
            found.append(key)
    return found


def weather_in(text: str):
    if "暴雨后" in text or "雨后" in text:
        return ["rain", "storm"]
    if "大雾" in text or "雾" in text:
        return ["fog"]
    if "连续晴" in text:
        return ["clear", "drought"]
    if "风暴后" in text:
        return ["storm", "typhoon"]
    if "风雨" in text:
        return ["rain", "storm", "typhoon"]
    return []


def first_day(text: str):
    match = re.search(r"第\s*(\d+)\s*天", text)
    if match:
        n = int(match.group(1))
        if "前后" in text:
            return max(1, n - 3)
        return n
    return None


def clue_for(text: str):
    for pattern, clue in CLUE_HINTS:
        if re.search(pattern, text):
            return clue
    return None


def scene_for(cat: str, eid: str, text: str):
    if cat == "native":
        return "assets/art/scenes/valley.webp"
    if cat == "origin":
        return {
            "soldier": "assets/art/scenes/camp.webp",
            "hunter": "assets/art/scenes/jungle.webp",
            "doctor": "assets/art/scenes/valley.webp",
            "fisher": "assets/art/scenes/reef.webp",
            "stonecutter": "assets/art/scenes/peak.webp",
            "farmer": "assets/art/scenes/valley.webp",
            "explorer": "assets/art/scenes/jungle.webp",
            "butcher": "assets/art/scenes/reef.webp",
        }.get(eid, "assets/art/scenes/camp.webp")
    if eid in ("EV-M01", "EV-D07", "EV-D27"):
        return "assets/art/events/wrecked-boat.webp"
    if "暴雨" in text or "风暴" in text or "台风" in text:
        return "assets/art/events/storm.webp"
    if "潮下洞" in text or "铁鲸" in text or "鲸" in text:
        return "assets/art/scenes/underwater-cave.webp"
    if "山顶" in text or "听潮台" in text or "旧站" in text:
        return "assets/art/scenes/peak.webp"
    if "溪谷" in text or "潮谷" in text or "梯田" in text:
        return "assets/art/scenes/valley.webp"
    if "礁石" in text or "海" in text or "潮" in text:
        return "assets/art/scenes/reef.webp"
    if "丛林" in text or "林" in text:
        return "assets/art/scenes/jungle.webp"
    if cat == "origin":
        return "assets/art/scenes/camp.webp"
    return "assets/art/scenes/camp.webp"


def conditions_for(cat: str, eid: str, trigger: str, core: str, origin: str | None = None):
    req = {}
    seasons = seasons_in(trigger)
    if seasons:
        req["season"] = seasons[0] if len(seasons) == 1 else seasons
    weather = weather_in(trigger)
    if weather:
        req["requiresWeather"] = weather

    if cat == "origin":
        req["origin"] = origin
        node = int(eid[-2:])
        req["dayMin"] = [2, 60, 150, 270][node - 1]
    elif cat == "rescue":
        day_by_id = {
            "R01": 4, "R02": 20, "R03": 30, "R04": 45, "R05": 75,
            "R06": 30, "R07": 45, "R08": 60, "R09": 90, "R10": 75,
            "R11": 15, "R12": 150, "R13": 180, "R14": 120, "R15": 150,
            "R16": 210, "R17": 240, "R18": 365, "R19": 300, "R20": 365,
        }
        req["dayMin"] = day_by_id[eid[-3:]]
    else:
        day = first_day(trigger)
        if day:
            req["dayMin"] = day
        elif "T1 后" in trigger or "T1后" in trigger:
            req["dayMin"] = 15
        elif "后段" in trigger:
            req["dayMin"] = 180
        elif "旧船后" in trigger or "旧船/打捞后" in trigger:
            req["dayMin"] = 5
        else:
            req["dayMin"] = 2

    if cat == "native":
        if eid != "EV-NV01":
            req.setdefault("requiresNativeFlags", {})["contact"] = True
        if "高信任" in trigger or "高信任" in core:
            req["requiresNativeRelationMin"] = 30
        elif "关系达标" in trigger:
            req["requiresNativeRelationMin"] = 15
        elif "信任" in trigger:
            req["requiresNativeRelationMin"] = 20
        if "冬季" in trigger:
            req["season"] = "winter"
        if "秋" in trigger:
            req["season"] = "autumn"
        if "夏" in trigger:
            req["season"] = "summer"
        if "第 330 天" in trigger:
            req["dayMin"] = 330

    if eid in ("EV-M03", "EV-NV01", "EV-NV02"):
        req.setdefault("requiresLocations", []).append("valley")
    if eid in ("EV-NV06", "EV-R02"):
        req.setdefault("requiresLocations", []).append("peak")
    if eid in ("EV-R15", "EV-NV11"):
        # 这两条是潮门/潮下隐藏线的故事节点，不阻塞早期解锁；由剧情旗标或天数推进。
        pass

    if cat == "night":
        if eid in ("EV-N06", "EV-N07"):
            req.setdefault("requiresNativeFlags", {})["contact"] = True

    if cat == "collection":
        counters = {}
        for pattern, key in [
            (r"手动钓鱼\s*(\d+)\s*次", "manualFishing"),
            (r"狩猎\s*(\d+)\s*次", "manualHunting"),
            (r"搜查\s*(\d+)\s*次", "searches"),
            (r"烹饪/熏制\s*(\d+)\s*次", "cooking"),
            (r"制作\s*(\d+)\s*件", "crafts"),
            (r"生火\s*(\d+)\s*次", "fireLights"),
        ]:
            match = re.search(pattern, trigger)
            if match:
                counters[key] = int(match.group(1))
        if counters:
            req["requiresCounter"] = counters
        if eid == "EV-C19":
            req["season"] = "winter"
        if eid in ("EV-C04", "EV-C08"):
            req["dayMin"] = 150
        if eid == "EV-C12":
            req["dayMin"] = 120
        if eid == "EV-C16":
            req["dayMin"] = 60
        if eid == "EV-C17":
            req["dayMin"] = 90
        if eid == "EV-C18":
            req["dayMin"] = 180
        if eid == "EV-C20":
            req["dayMin"] = 330
    return req


def flags_for(eid: str):
    return {eid + "_done": True}


def build_event(cat: str, eid: str, title: str, trigger: str, core: str, origin: str | None = None, origin_name: str | None = None):
    title = clean_title(title)
    req = conditions_for(cat, eid, trigger, core, origin)
    clue = clue_for(title + " " + trigger + " " + core)
    safe = {"flags": flags_for(eid)}
    bold = {"flags": flags_for(eid)}
    fail = {"stress": 5}
    if cat == "native":
        safe["nativeRelation"] = 2
        bold["nativeRelation"] = 4
        fail = {"nativeRelation": -2, "stress": 4}
    elif cat in ("daily", "weather"):
        bold["res"] = {"wood": 1, "fiber": 1}
        fail = {"damage": 4}
    elif cat == "night":
        bold["res"] = {"hide": 1}
        fail = {"damage": 5, "stress": 4}
    elif cat in ("main", "rescue"):
        bold["res"] = {"scrap": 1}
        fail = {"stress": 5}
    elif cat == "origin":
        safe["flags"]["origin_story"] = True
        bold["flags"]["origin_story"] = True
        bold["res"] = {"wood": 1}
        fail = {"stress": 4}
    elif cat == "collection":
        bold["res"] = {"wood": 2}
        fail = {"stress": 3}
    if clue:
        safe["clues"] = [clue]
        bold["clues"] = [clue]
    safe_desc = "先按最稳妥的方式处理，优先保证营地与同伴的安全。"
    bold_desc = "主动迈出一步，争取更大的线索或收获；失败会付出代价。"
    kicker = CATEGORY_LABELS.get(cat, cat)
    if cat == "origin":
        kicker = f"出身 · {origin_name}"
    if cat == "weather":
        kicker = f"天气与环境 · {trigger}"
    if cat == "main":
        kicker = f"主线 · {trigger}"
    event = {
        "id": eid, "pool": cat, "fullEvent": True, "legacyAlias": eid in LEGACY_ALIASES,
        "once": True, "kicker": kicker, "title": title,
        "image": scene_for(cat, eid, core),
        "text": f"{title}。{core}。潮声在远处起落，你得决定怎么做。",
        "requires": req,
        "choices": [
            {
                "id": "safe", "title": "谨慎处理", "tone": "safe",
                "desc": safe_desc, "preview": "稳妥推进 · 可能获得线索/关系 · 无风险",
                "effects": safe
            },
            {
                "id": "bold", "title": "主动尝试", "tone": "risky", "chance": 0.65,
                "desc": bold_desc, "preview": "成功获得额外收获；失败会付出代价",
                "risk": "失败：压力/体力或关系受损",
                "effects": bold, "failEffects": fail
            }
        ]
    }
    return event


def main():
    tables = parse_tables()
    events = []
    for row in tables["daily"]:
        events.append(build_event("daily", row[0], row[1], row[2], row[3]))
    for row in tables["weather"]:
        events.append(build_event("weather", row[0], row[1], row[2], row[3]))
    for row in tables["main"]:
        events.append(build_event("main", row[0], row[1], row[2], row[3]))
    for row in tables["night"]:
        events.append(build_event("night", row[0], row[1], row[2], row[3]))
    for row in tables["native"]:
        events.append(build_event("native", row[0], row[1], row[2], row[3]))
    for row in tables["origin"]:
        origin_name = row[0]
        origin, abbr = ORIGIN_IDS[origin_name]
        for index, title in enumerate(row[1:5], start=1):
            eid = f"EV-O-{abbr}{index:02d}"
            events.append(build_event("origin", eid, title, "出身故事", f"{title}是{origin_name}专属故事线的第 {index} 个节点，与你的救援与结局相关。", origin, origin_name))
    for row in tables["rescue"]:
        events.append(build_event("rescue", row[0], row[1], row[2], row[3]))
    for row in tables["collection"]:
        events.append(build_event("collection", row[0], row[1], row[2], row[3]))

    groups = {}
    for event in events:
        groups[event["pool"]] = groups.get(event["pool"], 0) + 1

    payload = json.dumps(events, ensure_ascii=False, indent=2)
    js = f"""/* 自动生成：tools/build_full_content.py；事件设计以 docs/07 的事件表为准。
 * 172 个完整版事件节点；其中 {len(LEGACY_ALIASES)} 个已有旧事件原型，标记 legacyAlias，由旧事件逻辑处理。
 */
(function (root) {{
  "use strict";
  const EVENTS = {payload};
  const GROUPS = {json.dumps(groups, ensure_ascii=False)};
  const content = {{
    events: EVENTS,
    groups: GROUPS,
    install(DATA) {{
      if (!DATA.storyEvents) DATA.storyEvents = {{}};
      DATA.fullEvents = {{}};
      DATA.fullEventGroups = {{ ...GROUPS }};
      for (const ev of EVENTS) {{
        DATA.fullEvents[ev.id] = ev;
        DATA.storyEvents[ev.id] = ev;
      }}
      return DATA;
    }}
  }};
  if (typeof module === "object" && module.exports) module.exports = content;
  root.IslandFullContent = content;
  if (root.GAME_DATA && !root.GAME_DATA.__fullContentInstalled) {{
    content.install(root.GAME_DATA);
    root.GAME_DATA.__fullContentInstalled = true;
  }}
}})(typeof globalThis !== "undefined" ? globalThis : this);
"""
    OUT.write_text(js, encoding="utf-8")
    print(f"wrote {OUT} with {len(events)} events; groups {groups}")


if __name__ == "__main__":
    main()
