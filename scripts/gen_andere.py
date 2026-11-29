import json, random, uuid, os

# "Andere" category – mix of connectors, prepositions, modal particles, etc.
OTHER_ENTRIES = [
    ('doch', 'however'),
    ('weil', 'because'),
    ('trotzdem', 'in spite of that'),
    ('gerne', 'gladly'),
    ('vielleicht', 'perhaps'),
    ('um', 'in order to'),
    ('für', 'for'),
    ('gegen', 'against'),
    ('mit', 'with'),
    ('ohne', 'without'),
]

LEVELS = ['A2', 'B1', 'B2']
TARGET_COUNT = 900
entries = []
while len(entries) < TARGET_COUNT:
    german, english = random.choice(OTHER_ENTRIES)
    entry = {
        "id": str(uuid.uuid4()),
        "german": german,
        "english": english,
        "level": random.choice(LEVELS),
        "example_de": f"{german.capitalize()} ist ein wichtiger Ausdruck.",
        "example_en": f"{english.capitalize()} is an important expression.",
        "metadata": {"type": "andere"}
    }
    entries.append(entry)

os.makedirs('data', exist_ok=True)
with open('data/andere_wortarten.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} andere_wortarten entries")
