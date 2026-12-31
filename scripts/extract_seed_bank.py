import json
import re
from pathlib import Path

BOOK_TEXT_PATH = Path(r"C:\React-Vibe-Coding\English Learning Website\.ga-tmp\book_text.txt")
OUT_PATH = Path(r"C:\React-Vibe-Coding\English Learning Website\src\data\raw_exercises.json")

PAGE_SPLIT_RE = re.compile(r"=== PAGE (\d+) ===")
EXERCISE_START_RE = re.compile(r"【(練習[一二三四五六七八九十]+)】")
ITEM_START_RE = re.compile(r"^\s*(\d+)\s*[.．、]")

CHAPTER_RANGES = [
    (1, 6, 16, "英文文法的最基本規則"),
    (2, 17, 24, "現在式和現在進行式"),
    (3, 25, 32, "過去式和過去進行式"),
    (4, 33, 48, "完成式"),
    (5, 49, 55, "未來式"),
    (6, 57, 62, "否定句子"),
    (7, 63, 69, "問句"),
    (8, 70, 90, "被動語氣"),
    (9, 91, 105, "動詞如何轉換成名詞"),
    (10, 106, 118, "如何將動詞改成形容詞"),
    (11, 119, 134, "片語與子句"),
    (12, 135, 165, "冠詞"),
    (13, 166, 178, "形容詞的比較級"),
    (14, 179, 188, "總複習的例子"),
]

CN_NUM_MAP = {
    "一": 1, "二": 2, "三": 3, "四": 4, "五": 5,
    "六": 6, "七": 7, "八": 8, "九": 9, "十": 10,
}


def cn_to_int(s: str) -> int:
    s = s.replace("練習", "")
    if s in CN_NUM_MAP:
        return CN_NUM_MAP[s]
    if "十" in s:
        parts = s.split("十")
        tens = CN_NUM_MAP.get(parts[0], 1) if parts[0] else 1
        ones = CN_NUM_MAP.get(parts[1], 0) if parts[1] else 0
        return tens * 10 + ones
    return 0


def chapter_for_page(page: int) -> int:
    for ch, start, end, _ in CHAPTER_RANGES:
        if start <= page <= end:
            return ch
    return 0


def classify_exercise(instruction: str, items: list[str]) -> str:
    if "改" in instruction or "錯" in instruction or any("＊" in it for it in items):
        return "correction"
    if "填充" in instruction or "填入" in instruction:
        return "fill"
    if "翻成" in instruction or "譯成" in instruction:
        return "translation"
    if "被動" in instruction or "改成" in instruction or "改寫" in instruction:
        return "transform"
    return "mixed"


def main() -> None:
    raw = BOOK_TEXT_PATH.read_text(encoding="utf-8")
    parts = PAGE_SPLIT_RE.split(raw)

    # Build list of (page_num, line_text)
    lines: list[tuple[int, str]] = []
    for i in range(1, len(parts), 2):
        page_num = int(parts[i])
        body = parts[i + 1]
        for line in body.splitlines():
            clean = re.sub(r"\s+", " ", line).strip()
            if clean:
                lines.append((page_num, clean))

    exercises = []
    current = None

    def flush() -> None:
        nonlocal current
        if not current:
            return
        items = current["items"]
        current["kind"] = classify_exercise(current["instruction"], items)
        current["itemCount"] = len(items)
        exercises.append(current)
        current = None

    for page_num, line in lines:
        m = EXERCISE_START_RE.search(line)
        if m:
            flush()
            label = m.group(1)
            ex_num = cn_to_int(label)
            after = line[m.end():].strip()
            current = {
                "id": f"ex-{ex_num:02d}",
                "number": ex_num,
                "label": label,
                "chapter": chapter_for_page(page_num),
                "page": page_num,
                "instruction": after,
                "items": [],
            }
            continue

        if current is None:
            continue

        # Stop exercise block if a new major section or chapter header starts
        if re.match(r"^第[一二三四五六七八九十]+章", line) or re.match(r"^\d+\.\d+\s+", line):
            flush()
            continue

        item_m = ITEM_START_RE.match(line)
        if item_m:
            item_num = int(item_m.group(1))
            item_text = line[item_m.end():].strip()
            current["items"].append(f"{item_num}. {item_text}")
        elif not current["items"] and len(current["instruction"]) < 80:
            # Continuation of instruction line
            if any(k in line for k in ("請", "將", "譯", "翻", "改", "填", "寫", "用", "選", "加", "空", "：")):
                current["instruction"] = (current["instruction"] + " " + line).strip()
            else:
                # Probably heading of next explanation section
                flush()
        elif current["items"] and len(line) < 90:
            # Continuation of last item only if it looks like a sentence fragment
            if line[0] not in ("【", "（") and not line.startswith("註") and not line.startswith("規則"):
                # Heuristic: stop if line has lots of Chinese explanation after English items
                has_prev_en = bool(re.search(r"[A-Za-z]{3,}", current["items"][-1]))
                mostly_zh = len(re.findall(r"[\u4e00-\u9fff]", line)) > 12
                if has_prev_en and mostly_zh:
                    flush()
                else:
                    current["items"][-1] = (current["items"][-1] + " " + line).strip()
            else:
                flush()

    flush()

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "source": "專門替中國人寫的英文基本文法 (李家同、海柏)",
        "chapters": [
            {"id": ch, "title": title, "startPage": s, "endPage": e}
            for ch, s, e, title in CHAPTER_RANGES
        ],
        "exercises": exercises,
        "hasAnswerKeyInPdf": False,
    }
    OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    total_items = sum(ex["itemCount"] for ex in exercises)
    kinds: dict[str, int] = {}
    for ex in exercises:
        kinds[ex["kind"]] = kinds.get(ex["kind"], 0) + 1
    print(f"Extracted {len(exercises)} exercises, {total_items} items")
    print("Kinds:", kinds)
    print("Empty exercises:", [ex["id"] for ex in exercises if ex["itemCount"] == 0])


if __name__ == "__main__":
    main()
