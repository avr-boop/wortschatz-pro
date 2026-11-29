"""audit_banks.py
Audits every .py file in scripts/banks/:
 - Finds the WORDS/ENTRIES/DATA list variable
 - Reports total entries, unique German words, and invalid svg_keys
Prints per-file rows + overall totals.
"""
import os
import importlib.util

# ── Load SVG key pool ─────────────────────────────────────────────────────────
_pool_path = os.path.join(os.path.dirname(__file__), 'svg_key_pool.py')
_pool_spec = importlib.util.spec_from_file_location('svg_key_pool', _pool_path)
_pool_mod  = importlib.util.module_from_spec(_pool_spec)
_pool_spec.loader.exec_module(_pool_mod)
VALID_KEYS = getattr(_pool_mod, 'SVG_KEYS', set())

BANK_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), 'banks'))

def _find_words(mod):
    """Return the first list of strings found under WORDS, ENTRIES, DATA,
    or any module-level attribute."""
    for name in ('WORDS', 'ENTRIES', 'DATA'):
        val = getattr(mod, name, None)
        if isinstance(val, list) and val and isinstance(val[0], str):
            return val
    # Fallback: scan all public attributes
    for name in dir(mod):
        if name.startswith('_'):
            continue
        val = getattr(mod, name)
        if isinstance(val, list) and val and isinstance(val[0], str):
            return val
    return []


total_all   = 0
unique_all  = set()
bad_key_all = 0

header = f"{'File':<30} {'Total':>7} {'Unique':>7} {'BadKeys':>8}"
print(header)
print('-' * len(header))

for fname in sorted(os.listdir(BANK_DIR)):
    if fname.startswith('__') or not fname.endswith('.py'):
        continue
    path = os.path.join(BANK_DIR, fname)
    try:
        spec = importlib.util.spec_from_file_location('_bank', path)
        mod  = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        words = _find_words(mod)
    except Exception as exc:
        print(f"{fname:<30}  ERROR: {exc}")
        continue

    total    = len(words)
    german   = set()
    bad_keys = []

    for line in words:
        parts = line.split('|')
        if parts:
            german.add(parts[0].strip())
        if len(parts) >= 7:
            key = parts[6].strip()
            if VALID_KEYS and key not in VALID_KEYS:
                bad_keys.append(key)

    unique    = len(german)
    total_all += total
    unique_all.update(german)
    bad_key_all += len(bad_keys)

    flag = '' if (unique == total and not bad_keys) else '  ← NEEDS FIX'
    print(f"{fname:<30} {total:>7} {unique:>7} {len(bad_keys):>8}{flag}")

print('-' * len(header))
print(f"{'TOTAL':<30} {total_all:>7} {len(unique_all):>7} {bad_key_all:>8}")
