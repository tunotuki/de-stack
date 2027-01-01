"""A skill's text together with the rules it links, which is where its statements can live."""
import re
from pathlib import Path


def with_rules(path: Path) -> str:
    text = path.read_text()
    rules = dict.fromkeys(re.findall(r"\]\(((?:\.\./)+rules/[a-z0-9-]+\.md)", text))
    return "\n".join([text, *((path.parent / r).read_text() for r in rules)])
