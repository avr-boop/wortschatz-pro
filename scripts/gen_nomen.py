import os, json, uuid, glob, importlib.util

# Generate noun entries from bank files
entries = []

# Load bank files
bank_files = glob.glob(os.path.join(os.path.dirname(__file__), 'banks', 'nomen_*.py'))
for bank_path in bank_files:
    spec = importlib.util.spec_from_file_location('bank', bank_path)
    bank = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bank)
    for line in getattr(bank, 'WORDS', []):
        parts = line.split('|')
        if len(parts) != 7:
            continue
        german, english, level, grammar_meta, example_de, example_en, svg_key = parts
        # Extract article and noun base
        article = ''
        noun = german
        for art in ('der ', 'die ', 'das '):
            if german.startswith(art):
                article = art.strip()
                noun = german[len(art):]
                break
        # Extract plural and genitive from grammar_meta if present
        plural = ''
        genitive = ''
        # Expected format: "Plural: ...; Genitive: ..."
        for part in grammar_meta.split(';'):
            part = part.strip()
            if part.lower().startswith('plural:'):
                plural = part.split(':', 1)[1].strip()
            elif part.lower().startswith('genitive:'):
                genitive = part.split(':', 1)[1].strip()
        entry = {
            'id': str(uuid.uuid4()),
            'german': german,
            'english': english,
            'level': level,
            'grammar_meta': grammar_meta,
            'example_de': example_de,
            'example_en': example_en,
            'svg_key': svg_key,
            'category': 'nomen',
            'article': article,
            'plural': plural,
            'genitive': genitive,
            'sub_type': ''
        }
        entries.append(entry)

# Write out JSON dataset
os.makedirs('data', exist_ok=True)
with open('data/nomen.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)

print(f"Generated {len(entries)} noun entries")
