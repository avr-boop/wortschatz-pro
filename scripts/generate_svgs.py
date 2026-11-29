"""generate_svgs.py
Generates one flat-vector SVG file per key in svg_key_pool.SVG_KEYS.
Each SVG contains multiple themed shapes; no <text> tags are used.
Output directory: wortschatz-assets/svgs/
"""
import os
import sys
import importlib.util
import math

# ── Path setup ────────────────────────────────────────────────────────────────
BASE_DIR   = os.path.abspath(os.path.dirname(__file__))
ASSETS_ROOT = os.path.abspath(os.path.join(BASE_DIR, '..', 'wortschatz-assets'))
SVG_DIR     = os.path.join(ASSETS_ROOT, 'svgs')
os.makedirs(SVG_DIR, exist_ok=True)

# ── Load SVG key pool ─────────────────────────────────────────────────────────
pool_spec = importlib.util.spec_from_file_location(
    'svg_key_pool', os.path.join(BASE_DIR, 'svg_key_pool.py'))
pool_mod = importlib.util.module_from_spec(pool_spec)
pool_spec.loader.exec_module(pool_mod)
SVG_KEYS_LIST = pool_mod.SVG_KEYS_LIST   # sorted list

# ── Accent palette (one colour per category group) ───────────────────────────
PALETTE = [
    '#6366f1', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
    '#ec4899', '#06b6d4', '#d97706', '#14b8a6', '#f43f5e',
    '#3b82f6', '#84cc16', '#f97316', '#a855f7', '#0ea5e9',
]

def _accent(key: str) -> str:
    """Deterministic accent colour from key name."""
    return PALETTE[hash(key) % len(PALETTE)]

# ── Shape helpers ─────────────────────────────────────────────────────────────
def _circle(cx, cy, r, fill, opacity=0.75):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" opacity="{opacity}"/>'

def _rect(x, y, w, h, fill, rx=4, opacity=0.75):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" opacity="{opacity}"/>'

def _line(x1, y1, x2, y2, stroke, sw=3):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round"/>'

def _poly(pts, fill, opacity=0.65):
    pts_str = ' '.join(f'{x},{y}' for x, y in pts)
    return f'<polygon points="{pts_str}" fill="{fill}" opacity="{opacity}"/>'

def _arc_path(cx, cy, r, fill, opacity=0.5):
    """Half-circle arc (top half)."""
    x1, y1 = cx - r, cy
    x2, y2 = cx + r, cy
    return (f'<path d="M {x1} {y1} A {r} {r} 0 0 1 {x2} {y2} Z" '
            f'fill="{fill}" opacity="{opacity}"/>')

# ── Per-category scene builders ───────────────────────────────────────────────
# Each returns a list of SVG element strings.
# The viewBox is 80×80.

SCENE_SHAPES = {
    # Movement & Direction
    "scene_movement": lambda c, d: [
        _rect(10, 35, 40, 10, c), _poly([(50,25),(65,40),(50,55)], d),
        _circle(20, 40, 5, d, 0.6)],
    "scene_direction": lambda c, d: [
        _line(10,40,70,40,c), _poly([(60,30),(75,40),(60,50)], d),
        _circle(15, 40, 4, c, 0.5)],
    "scene_travel": lambda c, d: [
        _rect(15,45,50,12,c,6), _rect(25,38,12,10,d,3),
        _circle(22,60,6,d), _circle(53,60,6,d)],
    "scene_arrival": lambda c, d: [
        _poly([(40,10),(70,60),(10,60)], c, 0.5),
        _rect(32,45,16,16,d,2), _line(40,10,40,45,d)],
    "scene_departure": lambda c, d: [
        _rect(10,50,60,10,c,2), _poly([(40,10),(55,45),(25,45)], d, 0.7),
        _line(40,10,40,50,c,2)],

    # Communication
    "scene_communication": lambda c, d: [
        _rect(10,15,45,30,c,8), _poly([(20,45),(25,55),(40,45)], c, 0.8),
        _circle(25,30,5,d), _circle(37,30,5,d)],
    "scene_conversation": lambda c, d: [
        _rect(5,10,35,22,c,8), _poly([(12,32),(17,42),(30,32)], c, 0.8),
        _rect(40,25,35,22,d,8), _poly([(67,47),(62,57),(50,47)], d, 0.8)],
    "scene_writing": lambda c, d: [
        _rect(15,10,50,55,c,3), _line(25,25,55,25,d),
        _line(25,35,55,35,d), _line(25,45,45,45,d),
        _rect(55,55,10,5,d,1)],
    "scene_reading": lambda c, d: [
        _rect(5,20,30,45,c,2), _rect(45,20,30,45,c,2),
        _line(5,42,35,42,d,1), _line(45,42,75,42,d,1),
        _line(35,20,45,20,d,2)],
    "scene_listening": lambda c, d: [
        _circle(40,30,20,c,0.4), _arc_path(40,30,12,d,0.7),
        _line(28,30,28,55,d), _line(52,30,52,55,d),
        _line(28,55,52,55,d,4)],

    # Work & Career
    "scene_work": lambda c, d: [
        _rect(15,30,50,35,c,4), _rect(25,20,30,15,d,3),
        _line(30,37,50,37,d), _line(30,47,50,47,d)],
    "scene_office": lambda c, d: [
        _rect(10,20,60,45,c,3), _rect(20,30,40,20,d,2),
        _rect(30,55,20,10,c), _line(10,55,70,55,d,2)],
    "scene_meeting": lambda c, d: [
        _rect(20,35,40,25,c,4),
        _circle(20,25,8,d), _circle(40,25,8,d), _circle(60,25,8,d)],
    "scene_planning": lambda c, d: [
        _rect(10,10,60,60,c,3),
        _line(10,30,70,30,d), _line(30,10,30,70,d),
        _rect(33,33,15,15,d,2)],
    "scene_production": lambda c, d: [
        _rect(10,40,20,25,c,3), _rect(35,30,20,35,c,3),
        _rect(60,20,10,45,c,3), _line(10,65,70,65,d,3)],

    # Finance & Commerce
    "scene_finance": lambda c, d: [
        _circle(40,40,28,c,0.3), _circle(40,40,16,d,0.5),
        _line(40,20,40,60,c,2), _line(20,40,60,40,c,2)],
    "scene_shopping": lambda c, d: [
        _rect(15,30,50,35,c,4), _line(20,30,15,15,d,3),
        _line(60,30,65,15,d,3), _line(15,15,65,15,d,3),
        _circle(27,70,6,d), _circle(53,70,6,d)],
    "scene_payment": lambda c, d: [
        _rect(10,25,60,35,c,6), _rect(10,32,60,10,d,0),
        _rect(45,42,18,8,d,3)],
    "scene_market": lambda c, d: [
        _poly([(10,55),(40,15),(70,55)], c, 0.5),
        _rect(20,40,20,20,d,2), _rect(45,40,15,20,d,2)],
    "scene_contract": lambda c, d: [
        _rect(15,10,50,65,c,3),
        _line(25,30,55,30,d), _line(25,40,55,40,d),
        _line(25,50,45,50,d), _rect(20,58,25,10,d,2)],

    # Time & Schedule
    "scene_time": lambda c, d: [
        _circle(40,40,28,c,0.35), _circle(40,40,24,d,0.0),
        _line(40,40,40,20,d,3), _line(40,40,55,45,d,2),
        _circle(40,40,3,d)],
    "scene_calendar": lambda c, d: [
        _rect(10,20,60,50,c,3), _line(10,33,70,33,d,2),
        _line(30,20,30,70,d,1), _line(50,20,50,70,d,1),
        _rect(14,22,10,8,d,2), _rect(54,22,10,8,d,2)],
    "scene_routine": lambda c, d: [
        _circle(40,40,25,c,0.3),
        _line(40,15,40,40,d,3), _poly([(35,55),(40,70),(45,55)], d, 0.7)],
    "scene_deadline": lambda c, d: [
        _circle(40,40,28,c,0.35), _line(40,40,55,25,d,3),
        _circle(40,40,3,d), _rect(55,10,15,8,d,2)],
    "scene_duration": lambda c, d: [
        _rect(10,35,60,10,c,5), _circle(10,40,8,d),
        _circle(70,40,8,d), _line(10,40,70,40,d,2)],

    # Transport
    "scene_transport": lambda c, d: [
        _rect(10,40,55,20,c,6), _poly([(20,40),(30,25),(50,25),(60,40)], d, 0.7),
        _circle(20,62,8,d), _circle(50,62,8,d)],
    "scene_road": lambda c, d: [
        _poly([(20,70),(60,70),(75,10),(5,10)], c, 0.3),
        _line(40,70,40,10,d,2)],
    "scene_public_transit": lambda c, d: [
        _rect(15,20,50,45,c,5), _line(15,38,65,38,d,2),
        _rect(22,25,15,10,d,3), _rect(43,25,15,10,d,3),
        _circle(25,67,7,d), _circle(55,67,7,d)],
    "scene_airport": lambda c, d: [
        _poly([(40,10),(70,45),(40,38),(10,45)], c, 0.6),
        _rect(36,38,8,30,d), _rect(10,65,60,5,c,2)],
    "scene_parking": lambda c, d: [
        _rect(10,10,60,60,c,5), _rect(25,25,15,35,d,3),
        _rect(25,25,30,15,d,3), _circle(40,43,8,d,0.4)],

    # Emotions & States
    "scene_emotion": lambda c, d: [
        _circle(40,38,25,c,0.4),
        _arc_path(40,45,10,d,0.8), _circle(31,33,4,d), _circle(49,33,4,d)],
    "scene_happiness": lambda c, d: [
        _circle(40,38,25,c,0.35),
        _arc_path(40,46,12,d,0.8), _circle(31,33,4,d), _circle(49,33,4,d),
        _poly([(30,10),(40,5),(50,10),(45,20),(35,20)], d, 0.5)],
    "scene_stress": lambda c, d: [
        _circle(40,40,25,c,0.3), _line(30,30,50,50,d,3),
        _line(50,30,30,50,d,3), _circle(40,40,5,d)],
    "scene_conflict": lambda c, d: [
        _circle(22,40,15,c,0.5), _circle(58,40,15,d,0.5),
        _poly([(34,33),(46,33),(40,45)], '#ff0000', 0.6)],
    "scene_surprise": lambda c, d: [
        _circle(40,38,25,c,0.4), _circle(40,42,8,d,0.0),
        _circle(40,42,8,'white',0.8),
        _circle(31,33,4,d), _circle(49,33,4,d),
        _poly([(30,5),(40,0),(50,5),(50,15),(30,15)], d, 0.4)],

    # Health & Body
    "scene_health": lambda c, d: [
        _rect(32,10,16,60,c,4), _rect(10,32,60,16,c,4),
        _circle(40,40,8,d,0.4)],
    "scene_medical": lambda c, d: [
        _rect(20,15,40,55,c,5), _rect(30,10,20,15,d,3),
        _line(30,35,50,35,d), _line(40,25,40,45,d)],
    "scene_exercise": lambda c, d: [
        _circle(40,20,10,c,0.6),
        _line(40,30,40,55,d,3), _line(40,43,25,35,d,3), _line(40,43,55,35,d,3),
        _line(40,55,25,70,d,3), _line(40,55,55,70,d,3)],
    "scene_rest": lambda c, d: [
        _rect(5,45,70,20,c,5), _circle(25,42,12,d,0.6),
        _rect(10,30,20,18,d,4)],
    "scene_nutrition": lambda c, d: [
        _circle(25,45,18,c,0.5), _circle(55,45,18,d,0.5),
        _line(25,25,25,45,c,3), _line(55,25,55,45,d,3)],

    # Nature & Environment
    "scene_nature": lambda c, d: [
        _poly([(40,5),(60,40),(50,40),(55,65),(25,65),(30,40),(20,40)], c, 0.6),
        _rect(36,60,8,15,d)],
    "scene_weather": lambda c, d: [
        _circle(25,30,18,c,0.5), _circle(45,25,20,c,0.5),
        _circle(60,32,15,c,0.5),
        _line(25,55,20,70,d,2), _line(40,55,38,70,d,2), _line(55,55,53,70,d,2)],
    "scene_landscape": lambda c, d: [
        _poly([(0,80),(30,30),(60,55),(80,20),(80,80)], c, 0.5),
        _circle(65,20,12,d,0.7)],
    "scene_animals": lambda c, d: [
        _circle(30,35,18,c,0.5), _circle(50,38,15,d,0.5),
        _circle(25,20,8,c,0.6), _circle(38,18,8,c,0.6),
        _poly([(30,52),(50,52),(40,70)], d, 0.5)],
    "scene_environment": lambda c, d: [
        _circle(40,40,25,c,0.3),
        _poly([(40,10),(55,35),(45,35),(50,60),(30,60),(35,35),(25,35)], d, 0.7)],

    # Technology
    "scene_technology": lambda c, d: [
        _rect(10,15,60,40,c,4), _rect(28,55,24,10,d,3), _line(10,65,70,65,d,2),
        _rect(20,25,40,20,d,2)],
    "scene_computer": lambda c, d: [
        _rect(10,15,60,40,c,4), _rect(20,22,40,25,d,2),
        _rect(28,55,24,10,c,3), _line(10,65,70,65,d,2)],
    "scene_internet": lambda c, d: [
        _circle(40,40,25,c,0.3), _line(40,15,40,65,d,2),
        _line(15,40,65,40,d,2),
        _arc_path(40,40,25,'none',0), # placeholder
        _circle(40,40,4,d)],
    "scene_device": lambda c, d: [
        _rect(25,10,30,55,c,6), _rect(29,15,22,40,d,3),
        _circle(40,60,4,d)],
    "scene_data": lambda c, d: [
        _rect(10,10,18,60,c,3), _rect(31,25,18,45,d,3),
        _rect(52,38,18,32,c,3)],

    # Law & Society
    "scene_law": lambda c, d: [
        _rect(35,10,10,55,c), _rect(10,60,60,8,c,2),
        _line(15,35,35,20,d,2), _line(65,35,45,20,d,2),
        _circle(15,38,8,d,0.5), _circle(65,38,8,d,0.5)],
    "scene_rights": lambda c, d: [
        _circle(40,38,25,c,0.35),
        _line(40,20,40,55,d,2), _line(28,28,40,20,d,2), _line(52,28,40,20,d,2)],
    "scene_society": lambda c, d: [
        _circle(20,40,10,c,0.6), _circle(40,40,10,d,0.6), _circle(60,40,10,c,0.6),
        _line(20,40,60,40,d,2)],
    "scene_politics": lambda c, d: [
        _poly([(10,65),(40,15),(70,65)], c, 0.5),
        _rect(32,40,16,26,d,2), _rect(10,63,60,5,c,2)],
    "scene_administration": lambda c, d: [
        _rect(10,10,60,65,c,3),
        _line(20,25,60,25,d), _line(20,35,60,35,d),
        _line(20,45,60,45,d), _line(20,55,40,55,d)],

    # Education & Knowledge
    "scene_education": lambda c, d: [
        _poly([(10,45),(40,15),(70,45)], c, 0.5),
        _rect(20,45,40,25,c,2), _rect(32,55,16,15,d,2)],
    "scene_school": lambda c, d: [
        _rect(10,25,60,45,c,3), _poly([(10,25),(40,8),(70,25)], d, 0.6),
        _rect(32,45,16,25,c,2), _rect(20,33,15,15,d,3)],
    "scene_research": lambda c, d: [
        _circle(35,35,20,c,0.35), _line(50,50,68,68,d,5),
        _circle(35,35,8,d,0.5)],
    "scene_learning": lambda c, d: [
        _rect(15,10,50,60,c,3), _rect(22,20,36,10,d,2),
        _rect(22,35,36,8,d,2), _rect(22,48,25,8,d,2)],
    "scene_library": lambda c, d: [
        _rect(10,15,13,55,c), _rect(26,15,13,55,d),
        _rect(42,15,13,55,c), _rect(58,15,12,55,d),
        _line(10,15,70,15,c,3)],

    # Home & Daily Life
    "scene_home": lambda c, d: [
        _poly([(10,45),(40,15),(70,45)], c, 0.6),
        _rect(15,45,50,25,c,2), _rect(32,55,16,15,d,2),
        _rect(50,48,12,12,d,3)],
    "scene_kitchen": lambda c, d: [
        _rect(10,10,60,60,c,3), _circle(25,35,10,d,0.6),
        _circle(50,25,8,d,0.6), _rect(15,55,50,10,d,2)],
    "scene_cleaning": lambda c, d: [
        _rect(35,10,10,50,c), _poly([(25,55),(55,55),(60,70),(20,70)], d, 0.6),
        _line(20,30,30,20,c,2)],
    "scene_family": lambda c, d: [
        _circle(20,30,10,c,0.7), _circle(40,25,12,d,0.7), _circle(60,30,10,c,0.7),
        _rect(10,55,60,15,d,3)],
    "scene_leisure": lambda c, d: [
        _circle(40,35,22,c,0.4),
        _rect(28,32,8,20,d,3), _rect(44,32,8,20,d,3)],

    # Food & Drink
    "scene_food": lambda c, d: [
        _circle(40,38,25,c,0.4), _rect(25,36,30,5,d,2),
        _line(25,41,55,41,d)],
    "scene_cooking": lambda c, d: [
        _circle(25,45,18,c,0.5), _circle(55,45,18,c,0.5),
        _rect(10,38,60,8,d,2), _line(40,20,40,38,d,3)],
    "scene_restaurant": lambda c, d: [
        _rect(10,10,60,65,c,4),
        _rect(20,25,40,10,d,3), _rect(20,42,40,10,d,3),
        _circle(40,65,6,d)],
    "scene_drink": lambda c, d: [
        _rect(28,20,24,45,c,8), _rect(24,55,32,10,c,4),
        _rect(22,62,36,5,d,2)],
    "scene_grocery": lambda c, d: [
        _rect(15,30,50,35,c,4), _rect(25,20,30,15,d,3),
        _line(30,37,50,37,d), _circle(27,68,6,d), _circle(53,68,6,d)],

    # Abstract / Miscellaneous
    "scene_abstract": lambda c, d: [
        _circle(25,30,15,c,0.5), _circle(55,50,15,d,0.5),
        _line(10,70,70,10,c,2)],
    "scene_comparison": lambda c, d: [
        _rect(10,25,25,35,c,4), _rect(45,25,25,35,d,4),
        _line(35,40,45,40,c,2), _poly([(40,35),(45,40),(40,45)], d, 0.8)],
    "scene_quantity": lambda c, d: [
        _rect(10,55,15,15,c), _rect(28,45,15,25,d),
        _rect(46,30,15,40,c), _rect(64,15,10,55,d)],
    "scene_quality": lambda c, d: [
        _circle(40,38,25,c,0.3),
        _poly([(40,20),(44,33),(58,33),(47,41),(51,55),(40,46),(29,55),(33,41),(22,33),(36,33)], d, 0.7)],
    "scene_change": lambda c, d: [
        _circle(20,40,12,c,0.6), _circle(60,40,12,d,0.6),
        _line(32,40,48,40,c,3), _poly([(44,34),(50,40),(44,46)], d, 0.8)],
}


def generate_svg(key: str) -> str:
    """Build a themed multi-shape SVG for *key*. No <text> elements."""
    accent1 = _accent(key)
    accent2 = PALETTE[(hash(key) + 5) % len(PALETTE)]
    builder = SCENE_SHAPES.get(key)
    if builder:
        shapes = builder(accent1, accent2)
    else:
        # Generic fallback: 3 coloured shapes
        shapes = [
            _circle(25, 30, 15, accent1, 0.6),
            _rect(40, 40, 25, 20, accent2, 4, 0.6),
            _line(10, 60, 70, 20, accent1, 2),
        ]
    inner = '\n  '.join(shapes)
    return (
        f'<svg viewBox="0 0 80 80" fill="none" '
        f'xmlns="http://www.w3.org/2000/svg">\n  '
        f'{inner}\n</svg>\n'
    )


if __name__ == '__main__':
    generated = 0
    for key in SVG_KEYS_LIST:
        svg_content = generate_svg(key)
        out_path = os.path.join(SVG_DIR, f'{key}.svg')
        with open(out_path, 'w', encoding='utf-8') as fh:
            fh.write(svg_content)
        generated += 1

    print(f'Generated {generated} SVG files → {SVG_DIR}')
