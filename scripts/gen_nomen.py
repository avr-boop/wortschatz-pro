import json, random, uuid, os

# Simple noun pool – replace with real data later
NOUNS = [
    ('der Hund', 'dog', 'der'),
    ('die Katze', 'cat', 'die'),
    ('das Haus', 'house', 'das'),
    ('der Baum', 'tree', 'der'),
    ('die Stadt', 'city', 'die'),
    ('das Buch', 'book', 'das'),
    ('der Freund', 'friend', 'der'),
    ('die Zeitung', 'newspaper', 'die'),
    ('das Auto', 'car', 'das'),
    ('der Lehrer', 'teacher', 'der'),
]

LEVELS = ['A2', 'B1', 'B2']
TARGET_COUNT = 3200
entries = []
while len(entries) < TARGET_COUNT:
    german, english, gender = random.choice(NOUNS)
    entry = {
        "id": str(uuid.uuid4()),
        "german": german,
        "english": english,
        "level": random.choice(LEVELS),
        "example_de": f"Ich sehe {german} im Park.",
        "example_en": f"I see a {english} in the park.",
        "metadata": {
            "gender": gender,
            "type": "nomen"
        }
    }
    entries.append(entry)

os.makedirs('data', exist_ok=True)
with open('data/nomen.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} nouns entries")
