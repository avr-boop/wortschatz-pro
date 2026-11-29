import json, random, uuid, os

# Simple adverb pool – replace with real data later
ADVERBS = [
    ('heute', 'today'),
    ('morgen', 'tomorrow'),
    ('gestern', 'yesterday'),
    ('oft', 'often'),
    ('selten', 'rarely'),
    ('schnell', 'quickly'),
    ('langsam', 'slowly'),
    ('genau', 'exactly'),
    ('bald', 'soon'),
    ('spät', 'late'),
    ('früh', 'early'),
    ('draußen', 'outside'),
    ('drinnen', 'inside'),
    ('hier', 'here'),
    ('dort', 'there')
]

TARGET_COUNT = 1000  # approximate number of adverb entries

os.makedirs('data', exist_ok=True)

entries = []
for i in range(TARGET_COUNT):
    de, en = random.choice(ADVERBS)
    entry = {
        "id": str(uuid.uuid4()),
        "german": de,
        "english": en,
        "type": "adverb",
        "example": {
            "de": f"Ich komme {de}.",
            "en": f"I will come {en}."
        },
        "svg_key": f"adverb_{i}"
    }
    entries.append(entry)

output_path = os.path.join('data', 'adverbien.json')
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)

print(f"Generated {len(entries)} adverb entries → {output_path}")
