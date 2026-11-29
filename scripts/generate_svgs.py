import os, json, random

# Base directories
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATA_DIR = os.path.join(BASE_DIR, '..', 'data')
ASSETS_ROOT = os.path.abspath(os.path.join(BASE_DIR, '..', '..', 'wortschatz-assets'))
SVG_DIR = os.path.join(ASSETS_ROOT, 'svgs')

os.makedirs(SVG_DIR, exist_ok=True)

# Load all JSON files from data directory
json_files = [f for f in os.listdir(DATA_DIR) if f.endswith('.json')]
print(f"Found {len(json_files)} JSON files in {DATA_DIR}: {json_files}")

# Simple accent palette (fallback)
PALETTE = [
    '#6366f1', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec4899', '#06b6d4', '#d97706', '#14b8a6', '#f43f5e'
]

def generate_svg(svg_key, accent):
    """Create a multi‑shape flat SVG string for the given key.
    Uses random circles and rectangles with the specified accent color.
    """
    shape_count = random.randint(2, 4)
    elements = []
    for _ in range(shape_count):
        if random.choice([True, False]):
            cx = random.randint(10, 70)
            cy = random.randint(10, 70)
            r = random.randint(5, 15)
            opacity = round(random.uniform(0.2, 0.6), 2)
            elements.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{accent}" opacity="{opacity}" />')
        else:
            x = random.randint(5, 55)
            y = random.randint(5, 55)
            w = random.randint(10, 30)
            h = random.randint(10, 30)
            opacity = round(random.uniform(0.2, 0.6), 2)
            elements.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{accent}" opacity="{opacity}" />')
    svg = f'''<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">\n{"\n".join(elements)}\n</svg>'''
    return svg

for fname in json_files:
    path = os.path.join(DATA_DIR, fname)
    with open(path, 'r', encoding='utf-8') as f:
        entries = json.load(f)
    for entry in entries:
        if not isinstance(entry, dict): continue
        svg_key = entry.get('svg_key')
        if not svg_key:
            continue
        if not isinstance(entry, dict): continue
        accent = entry.get('svg_accent') or random.choice(PALETTE)
        svg_content = generate_svg(svg_key, accent)
        out_path = os.path.join(SVG_DIR, f"{svg_key}.svg")
        with open(out_path, 'w', encoding='utf-8') as out_f:
            out_f.write(svg_content)
        print(f"Generated {svg_key}.svg → {out_path}")

print('All SVG assets generated successfully.')
