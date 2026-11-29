import importlib.util, json, pathlib

def load_bank(path_str):
    p = pathlib.Path(path_str)
    spec = importlib.util.spec_from_file_location(p.stem, p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    for val in vars(mod).values():
        if isinstance(val, list) and val and isinstance(val[0], str) and "|" in val[0]:
            return val
    return []

if __name__ == "__main__":
    entries = load_bank("scripts/banks/trennbare_3.py") + load_bank("scripts/banks/trennbare_4.py")
    print(f"Loaded {len(entries)} trennbare_verben bank entries")
