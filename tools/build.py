"""Install markdown-it-py once, then run python3 tools/build.py after editing the report."""

import re
from pathlib import Path
from string import Template

from markdown_it import MarkdownIt


ROOT = Path(__file__).resolve().parents[1]
MD = MarkdownIt("commonmark", {"html": False}).enable("table")
MONTHS = "января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split()
SWITCH = """<div class="switch" role="group" aria-label="Вид данных" hidden>
  <button type="button" aria-pressed="true"><svg class="icon" aria-hidden="true"><use href="#graph"/></svg>График</button>
  <button type="button" aria-pressed="false"><svg class="icon" aria-hidden="true"><use href="#grid"/></svg>Таблица</button>
</div>"""


def report_stats(intro):
    total = re.search(r"\*\*([\d ]+ сообщени[еяй])\*\*", intro)[1].replace(" ", "\u00a0")
    start, end, year = re.search(r"(\d\d\.\d\d)–(\d\d\.\d\d)\.(\d{4})", intro).groups()

    def day_month(date):
        day, month = map(int, date.split("."))
        return f"{day}\u00a0{MONTHS[month - 1]}"

    return total, f"{day_month(start)} — {day_month(end)} {year}", f"{start} — {end}.{year}"


def table(section, label):
    data = section[section.index("\n|"):]
    return MD.render(data).replace("<table>", f'<table aria-label="{label}">')


def chapters(section):
    items = []
    for number, item in enumerate(re.split(r"^### \d+\. ", section, flags=re.M)[1:], 1):
        title, text = item.split("\n", 1)
        items.append(f"""<details>
  <summary><span class="rank">{number:02}</span>{MD.renderInline(title)}
    <svg class="icon" aria-hidden="true"><use href="#down"/></svg>
  </summary>
  <div class="copy">{MD.render(text)}</div>
</details>""")
    return "\n".join(items)


def build():
    text = (ROOT / "problems_analysis.md").read_text(encoding="utf-8")
    intro, topics, season, problems, events, findings, source = text.split("\n---\n")
    _, months, peaks = season.split("\n### ")
    total, period, short_period = report_stats(intro)
    template = Template((ROOT / "tools/page.html").read_text(encoding="utf-8"))
    page = template.substitute(
        total=total,
        period=period,
        short_period=short_period,
        switch=SWITCH,
        meta=MD.render(intro.split("\n", 1)[1].replace("\n**", "\n\n**")),
        topic_note=MD.render(topics.strip().split("\n", 1)[1].split("\n|", 1)[0]),
        topics=table(topics, "Количество сообщений и доля чата по темам"),
        months=table(months, "Активность чата по месяцам"),
        peaks=table(peaks, "Пики обсуждения проблем по сезонам"),
        problems=chapters(problems),
        events=MD.render(events.strip().split("\n", 1)[1]),
        findings=MD.render(findings.strip().split("\n", 1)[1]),
        source=MD.render(source),
    )
    (ROOT / "index.html").write_text(page, encoding="utf-8")


if __name__ == "__main__":
    build()
