import os, json, glob, importlib.util, uuid

# Generate "andere_wortarten" entries from bank files
entries = []

# Locate bank modules
bank_files = glob.glob(os.path.join(os.path.dirname(__file__), 'banks', 'andere_*.py'))
for bank_path in bank_files:
    spec = importlib.util.spec_from_file_location('bank', bank_path)
    bank = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bank)
    for line in getattr(bank, 'WORDS', []):
        parts = line.split('|')
        if len(parts) != 7:
            continue
        german, english, level, grammar_meta, example_de, example_en, svg_key = parts
        sub_type = ''
        case_info = ''
        for part in grammar_meta.split('·'):
            p = part.strip()
            if p.lower().startswith('typ:'):
                sub_type = p.split(':', 1)[1].strip()
            if p.lower().startswith('case:'):
                case_info = p.split(':', 1)[1].strip()
        entry = {
            'id': str(uuid.uuid4()),
            'german': german,
            'english': english,
            'level': level,
            'grammar_meta': grammar_meta,
            'example_de': example_de,
            'example_en': example_en,
            'svg_key': svg_key,
            'category': 'andere_wortarten',
            'sub_type': sub_type,
            'case_info': case_info,
        }
        entries.append(entry)

os.makedirs('data', exist_ok=True)
with open('data/andere_wortarten.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} andere_wortarten entries")
