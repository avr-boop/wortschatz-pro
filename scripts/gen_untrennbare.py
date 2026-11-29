import os, json, uuid, glob, importlib.util

# Generate untrennbare_verben entries from bank files
entries = []

# Define known inseparable prefixes
PREFIXES = ['be', 'emp', 'ent', 'er', 'ge', 'miss', 'ver', 'zer']

# Load bank files
bank_files = glob.glob(os.path.join(os.path.dirname(__file__), 'banks', 'untrennbare_*.py'))
for bank_path in bank_files:
    spec = importlib.util.spec_from_file_location('bank', bank_path)
    bank = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bank)
    for line in getattr(bank, 'WORDS', []):
        parts = line.split('|')
        if len(parts) != 7:
            continue
        german, english, level, grammar_meta, example_de, example_en, svg_key = parts
        # extract prefix and stem
        prefix = ''
        for p in PREFIXES:
            if german.startswith(p):
                prefix = p
                break
        stem = german[len(prefix):] if prefix else german
        entry = {
            'id': str(uuid.uuid4()),
            'german': german,
            'english': english,
            'level': level,
            'grammar_meta': grammar_meta,
            'example_de': example_de,
            'example_en': example_en,
            'svg_key': svg_key,
            'category': 'untrennbare_verben',
            'prefix': prefix,
            'stem': stem,
            'article': '',
            'sub_type': ''
        }
        entries.append(entry)

# Write out JSON dataset
os.makedirs('data', exist_ok=True)
with open('data/untrennbare_verben.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)

print(f"Generated {len(entries)} untrennbare_verben entries")
