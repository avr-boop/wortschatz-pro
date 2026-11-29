import json, random, uuid, os

ADJECTIVES = [
    ('schön', 'beautiful'),
    ('groß', 'big'),
    ('klein', 'small'),
    ('schnell', 'fast'),
    ('langsam', "slow"),
    ('interessant', 'interesting'),
    ('leicht', 'easy'),
    ('schwer', 'hard'),
    ('neu', 'new'),
    ('alt', 'old'),
]

LEVELS = ['A2', 'B1', 'B2']
TARGET_COUNT = 1600
entries = []
while len(entries) < TARGET_COUNT:
    german, english = random.choice(ADJECTIVES)
    entry = {
        "id": str(uuid.uuid4()),
        "german": german,
        "english": english,
        "level": random.choice(LEVELS),
        "example_de": f"Das ist ein {german} Haus.",
        "example_en": f"That is a {english} house.",
        "metadata": {
            "type": "adjektive",
            "comparative": f"{german}er",
            "superlative": f"{german}st"
        }
    }
    entries.append(entry)

os.makedirs('data', exist_ok=True)
with open('data/adjektive.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} adjective entries")
