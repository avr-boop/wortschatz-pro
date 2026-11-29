import json, random, uuid, os

# Simple pools for demonstration – replace with real curated data later
UNTRENNBARE_VERBS = [
    ('verstehen', 'to understand'),
    ('beginnen', 'to begin'),
    ('erklären', 'to explain'),
    ('entscheiden', 'to decide'),
    ('vorstellen', 'to imagine'),
    ('beitragen', 'to contribute'),
    ('empfehlen', 'to recommend'),
    ('entwickeln', 'to develop'),
    ('verabreden', 'to arrange'),
    ('veröffentlichen', 'to publish'),
]

LEVELS = ['A2', 'B1', 'B2']
TARGET_COUNT = 1500
entries = []
while len(entries) < TARGET_COUNT:
    german, english = random.choice(UNTRENNBARE_VERBS)
    entry = {
        "id": str(uuid.uuid4()),
        "german": german,
        "english": english,
        "level": random.choice(LEVELS),
        "example_de": f"Ich {german} das Projekt heute.",
        "example_en": f"I {english} the project today.",
        "metadata": {"type": "untrennbare_verben"}
    }
    entries.append(entry)

os.makedirs('data', exist_ok=True)
with open('data/untrennbare_verben.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} untrennbare_verben entries")
