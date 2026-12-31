"""Seleciona apenas pares completos, sem tocar em outros objetos do bucket."""
from datetime import date, timedelta
import re
import sys

PREFIX = "praticy/v1/"
FILES = ("database.dump.gpg", "deletions.gpg")


def expired(keys, today):
    days = set()
    for key in keys:
        match = re.fullmatch(r"praticy/v1/(\d{4}-\d{2}-\d{2})/database\.dump\.gpg", key)
        if match and PREFIX + match[1] + "/" + FILES[1] in keys:
            day = date.fromisoformat(match[1])
            if day <= today:
                days.add(day)
    if today not in days:
        raise ValueError("Cópia de hoje incompleta")
    keep = set()
    for group, count in [(lambda d: d, 7), (lambda d: d.isocalendar()[:2], 4),
                         (lambda d: (d.year, d.month), 3)]:
        periods = set()
        for day in sorted(days, reverse=True):
            if day < today - timedelta(days=89):
                break
            period = group(day)
            if period not in periods:
                keep.add(day)
                periods.add(period)
                if len(periods) == count:
                    break
    return sorted(PREFIX + str(day) + "/" + name for day in days - keep for name in FILES)


if __name__ == "__main__":
    import json
    for key in expired(set(json.load(sys.stdin)), date.fromisoformat(sys.argv[1])):
        print(key)
