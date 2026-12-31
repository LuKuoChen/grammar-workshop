import json
import re
from pathlib import Path
from pypdf import PdfReader

PDF_PATH = Path(r"C:\React-Vibe-Coding\English Learning Website\專門替中國人寫的英文基本文法.pdf")
OUT_PATH = Path(r"C:\React-Vibe-Coding\English Learning Website\.ga-tmp\pdf_scan.json")

CHAPTER_RE = re.compile(r"第[一二三四五六七八九十百0-9]+章[^\n]{0,30}")
EXERCISE_RE = re.compile(r"【?練習[一二三四五六七八九十0-9]+】?|練習題解答")


def main() -> None:
    reader = PdfReader(str(PDF_PATH))
    total_pages = len(reader.pages)
    empty_pages = []
    chapters = []
    exercises = []
    asterisk_total = 0

    for idx, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if len(text) < 20:
            empty_pages.append({"page": idx, "chars": len(text)})
            continue

        asterisk_total += text.count("＊")

        for line in text.splitlines():
            clean = line.strip()
            if not clean:
                continue
            if CHAPTER_RE.search(clean) and len(clean) < 40:
                chapters.append({"page": idx, "text": clean})
            if EXERCISE_RE.search(clean) and len(clean) < 40:
                exercises.append({"page": idx, "text": clean})

    report = {
        "total_pages": total_pages,
        "empty_or_image_pages": empty_pages,
        "asterisk_error_markers": asterisk_total,
        "chapters": chapters,
        "exercises": exercises,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Total pages: {total_pages}")
    print(f"Empty/image pages ({len(empty_pages)}): {[p['page'] for p in empty_pages]}")
    print(f"Asterisk error markers: {asterisk_total}")
    print(f"Chapters found: {len(chapters)}")
    for c in chapters:
        print(f"  p.{c['page']}: {c['text']}")
    print(f"Exercises/answers found: {len(exercises)}")
    for e in exercises:
        print(f"  p.{e['page']}: {e['text']}")


if __name__ == "__main__":
    main()
