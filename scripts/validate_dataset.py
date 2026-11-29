import os, json

DATA_DIR = os.path.join(os.path.dirname(__file__), '..', 'data')

# Exclude manifest.json from validation
json_files = [f for f in os.listdir(DATA_DIR) if f.endswith('.json') and f != 'manifest.json']
print(f"Found {len(json_files)} JSON files in {DATA_DIR}: {json_files}")

total_entries = 0
ids = set()
GermanWords = set()
for fname in json_files:
    path = os.path.join(DATA_DIR, fname)
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    count = len(data)
    total_entries += count
    for entry in data:
        if not isinstance(entry, dict):
            continue
        eid = entry.get('id')
        if eid in ids:
            print(f"Duplicate ID {eid} found in {fname}")
        ids.add(eid)
        german = entry.get('german')
        if german:
            GermanWords.add(german)
    print(f"{fname}: {count} entries")

print(f"Total entries across all files: {total_entries}")
if total_entries >= 10000:
    print("✅ Dataset meets the 10,000 entry requirement.")
else:
    print("⚠️ Dataset does NOT meet the 10,000 entry requirement.")

if len(GermanWords) == total_entries:
    print("✅ All German words are unique.")
else:
    print(f"⚠️ Mismatch: {total_entries - len(GermanWords)} duplicate German words detected.")
