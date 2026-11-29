"""Translate new public catalog fields at build time and cache them for future runs."""
import json
import re
import subprocess
import tempfile
from pathlib import Path
from urllib.request import urlopen
from shutil import copyfileobj

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "dist/data/auto-hi.js"
MODEL = ROOT / "tools/qa/.model"
BASE = "https://huggingface.co/Sams200/opus-mt-en-hi/resolve/01d93747657eaabcd03cc13351265293631382c0/"
PREFIX = "window.AUTO_HI = "


def translate(phrases):
    import ctranslate2
    import sentencepiece

    MODEL.mkdir(exist_ok=True)
    for name in ("config.json", "model.bin", "shared_vocabulary.json", "source.spm", "target.spm"):
        file = MODEL / name
        if not file.exists():
            with urlopen(BASE + name, timeout=120) as response, tempfile.NamedTemporaryFile(dir=MODEL, delete=False) as tmp:
                copyfileobj(response, tmp)
            Path(tmp.name).replace(file)
    tokenizer = sentencepiece.SentencePieceProcessor(model_file=str(MODEL / "source.spm"))
    decoder = sentencepiece.SentencePieceProcessor(model_file=str(MODEL / "target.spm"))
    engine = ctranslate2.Translator(str(MODEL), device="cpu", compute_type="int8")
    results = engine.translate_batch([tokenizer.encode(p, out_type=str) for p in phrases], max_batch_size=8, max_decoding_length=512)
    for phrase, result in zip(phrases, results, strict=True):
        translated = decoder.decode(result.hypotheses[0]).strip()
        digits = lambda s: sorted(re.findall(r"\d+(?:[.,]\d+)*", s.translate(str.maketrans("०१२३४५६७८९", "0123456789"))))
        if not re.search(r"[ऀ-ॿ]", translated) or digits(phrase) != digits(translated):
            raise ValueError(f"Review Hindi translation before publication: {phrase}")
        yield phrase, translated


def main():
    cache = json.loads(CACHE.read_text(encoding="utf8").strip().removeprefix(PREFIX).removesuffix(";"))
    required = json.loads(subprocess.check_output(["node", "tools/catalog-phrases.cjs"], cwd=ROOT, encoding="utf8"))
    missing = sorted(set(required) - cache.keys())
    if missing:
        cache.update(translate(missing))
        CACHE.write_text(PREFIX + json.dumps(cache, ensure_ascii=False, indent=2, sort_keys=True) + ";\n", encoding="utf8")
    print(f"New Hindi translations: {len(missing)}")


if __name__ == "__main__":
    main()
