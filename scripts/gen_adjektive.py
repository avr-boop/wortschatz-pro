import os, json, uuid, glob, importlib.util

# Generate adjective entries from bank files
entries = []

# Load adjective bank files
bank_files = glob.glob(os.path.join(os.path.dirname(__file__), 'banks', 'adjektive_*.py'))
for bank_path in bank_files:
    spec = importlib.util.spec_from_file_location('bank', bank_path)
    bank = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bank)
    for line in getattr(bank, 'WORDS', []):
        parts = line.split('|')
        if len(parts) != 7:
            continue
        german, english, level, grammar_meta, example_de, example_en, svg_key = parts
        # Extract comparative, superlative, antonym from grammar_meta if present
        comparative = ''
        superlative = ''
        antonym = ''
        for part in grammar_meta.split('·'):
            part = part.strip()
            if part.lower().startswith('komp:'):
                comparative = part.split(':', 1)[1].strip()
            elif part.lower().startswith('sup:'):
                superlative = part.split(':', 1)[1].strip()
            elif part.lower().startswith('ant:'):
                antonym = part.split(':', 1)[1].strip()
        entry = {
            'id': str(uuid.uuid4()),
            'german': german,
            'english': english,
            'level': level,
            'grammar_meta': grammar_meta,
            'example_de': example_de,
            'example_en': example_en,
            'svg_key': svg_key,
            'category': 'adjektive',
            'comparative': comparative,
            'superlative': superlative,
            'antonym': antonym,
            'sub_type': ''
        }
        entries.append(entry)

# Write out JSON dataset
os.makedirs('data', exist_ok=True)
with open('data/adjektive.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)

print(f"Generated {len(entries)} adjective entries")
