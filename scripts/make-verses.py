"""Writes src/data/verses.json from two public-domain Bibles on eBible.org.

World English Bible Updated (engwebu) and the 1934 Vietnamese Bible (vie1934).
Get <id>_vpl.zip from https://ebible.org/Scriptures/ and unzip it, then run:
  python3 scripts/make-verses.py <engwebu_vpl.txt> <vie1934_vpl.txt>
"""
import json
import re
import sys
from pathlib import Path

REFS = """LAM 3:22-23|ISA 43:18-19|PSA 34:18|1CO 10:13|MAT 11:28|PSA 46:1|ISA 40:31|2CO 12:9|PSA 139:23-24|PRO 4:23
ROM 8:1|PHI 4:6-7|GAL 5:1|PSA 23:1-3|JAM 5:16|ECC 4:9-10|2CO 5:17|PSA 103:8|ISA 41:10|MAT 6:34
GAL 6:2|PRO 24:16|PSA 121:1-2|ROM 12:2|PHI 4:8|1PE 5:7|HEB 12:1|PSA 37:23-24|GAL 6:9|PHI 1:6
MAT 26:41|PSA 103:13-14|PSA 4:8""".replace("\n", "|").split("|")

EN = {"LAM": "Lamentations", "ISA": "Isaiah", "PSA": "Psalm", "1CO": "1 Corinthians", "2CO": "2 Corinthians", "MAT": "Matthew", "PRO": "Proverbs", "ROM": "Romans",
      "PHI": "Philippians", "GAL": "Galatians", "JAM": "James", "ECC": "Ecclesiastes", "1PE": "1 Peter", "HEB": "Hebrews"}
VI = {"LAM": "Ca Thương", "ISA": "Ê-sai", "PSA": "Thi Thiên", "1CO": "1 Cô-rinh-tô", "2CO": "2 Cô-rinh-tô", "MAT": "Ma-thi-ơ", "PRO": "Châm Ngôn", "ROM": "Rô-ma",
      "PHI": "Phi-líp", "GAL": "Ga-la-ti", "JAM": "Gia-cơ", "ECC": "Truyền Đạo", "1PE": "1 Phi-e-rơ", "HEB": "Hê-bơ-rơ"}
# The Vietnamese file has a few letters left in an old encoding.
OLD_LETTERS = {"k” ": "kỳ ", "Aá": "Ấ", "Aà": "Ầ", "Aån": "Ẩn", "Aâ": "Â", "Eâ": "Ê", "Oâ": "Ô"}


def load(path):
    rows = (line.split(" ", 2) for line in Path(path).read_text(encoding="utf-8").splitlines())
    return {(row[0], row[1]): row[2].strip() for row in rows if len(row) == 3}


def passage(bible, ref):
    book, place = ref.split(" ")
    chapter, verses = place.split(":")
    first, _, last = verses.partition("-")
    text = " ".join(bible[(book, f"{chapter}:{n}")] for n in range(int(first), int(last or first) + 1))
    for old, new in OLD_LETTERS.items():
        text = text.replace(old, new)
    return tidy(text)


def tidy(text):
    """Drops psalm titles, quote marks left open by cutting a speech, and a trailing comma. The words stay as they are."""
    text = re.sub(r"^(?:(?:For the Chief Musician|By the sons of Korah|According to Alamoth|A Psalm by David|A Song of Ascents)\.\s*)+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    if text.count("“") != text.count("”"):
        text = text.strip("“”")
    text = re.sub(r"[,;]$", ".", text)
    return text[0].upper() + text[1:]


def main():
    english, vietnamese = load(sys.argv[1]), load(sys.argv[2])
    out = {}
    for ref in REFS:
        book, place = ref.split(" ")
        out[ref] = {"en": [f"{EN[book]} {place}", passage(english, ref)], "vi": [f"{VI[book]} {place}", passage(vietnamese, ref)]}
    Path("src/data/verses.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


main()
