import json, random, uuid
import os
# Simple word pools for demonstration (real data should be richer)
TRENNBARE_VERBS = [
    ('abfahren', 'to depart'),
    ('ankommen', 'to arrive'),
    ('aufstehen', 'to get up'),
    ('einkaufen', 'to shop'),
    ('ausgehen', 'to go out'),
    ('mitkommen', 'to come along'),
    ('zurückkehren', 'to return'),
    ('vorbereiten', 'to prepare'),
    ('weiterfahren', 'to continue driving'),
    ('zusammenarbeiten', 'to cooperate'),
]

LEVELS = ['A2', 'B1', 'B2']

entries = []
TARGET_COUNT = 1800
while len(entries) < TARGET_COUNT:
    german, english = random.choice(TRENNBARE_VERBS)
    entry = {
        "id": str(uuid.uuid4()),
        "german": german,
        "english": english,
        "level": random.choice(LEVELS),
        "example_de": f"Ich muss heute {german}.",
        "example_en": f"I have to {english} today.",
        "metadata": {
            "prefix": german.split(' ')[0] if ' ' in german else german[:2],
            "type": "trennbare_verben"
        },
        "svg_key": "split_arrows"
    }
    entries.append(entry)

import os
os.makedirs('data', exist_ok=True)
with open('data/trennbare_verben.json', 'w', encoding='utf-8') as f:
    json.dump(entries, f, ensure_ascii=False, indent=2)
print(f"Generated {len(entries)} trennbare_verben entries")
