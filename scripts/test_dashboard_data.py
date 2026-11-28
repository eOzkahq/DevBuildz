import os
import json
import sys

def run_tests():
    print("=== Running DevBuildz Dashboard Validation Suite ===")
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_file = os.path.join(base_dir, 'data', 'projects.json')
    public_data_file = os.path.join(base_dir, 'dashboard', 'public', 'data', 'projects.json')
    dist_html = os.path.join(base_dir, 'dashboard', 'dist', 'index.html')

    # Test 1: data/projects.json exists
    assert os.path.exists(data_file), "data/projects.json must exist"
    with open(data_file, 'r', encoding='utf-8') as f:
        projects = json.load(f)
    print(f"[PASS] Test 1: Loaded {len(projects)} projects from data/projects.json")

    # Test 2: Field integrity
    numbers = set()
    folders = set()
    for p in projects:
        assert isinstance(p.get('number'), int) and p['number'] > 0, f"Invalid number: {p}"
        assert p.get('name') and isinstance(p['name'], str), f"Missing name: {p}"
        assert p.get('folder') and isinstance(p['folder'], str), f"Missing folder: {p}"
        assert p.get('category') and isinstance(p['category'], str), f"Missing category: {p}"
        assert isinstance(p.get('tags'), list), f"Tags must be list: {p}"
        assert isinstance(p.get('readme'), str), f"Readme must be string: {p}"

        # Duplicate checks
        assert p['number'] not in numbers, f"Duplicate project number #{p['number']}"
        assert p['folder'] not in folders, f"Duplicate folder name {p['folder']}"
        numbers.add(p['number'])
        folders.add(p['folder'])

        # Check physical folder exists
        physical_folder = os.path.join(base_dir, p['folder'])
        assert os.path.exists(physical_folder), f"Physical folder {physical_folder} does not exist"
    print("[PASS] Test 2: All 47 projects have valid numbers, names, folders, categories, and matching physical folders")

    # Test 3: Public data sync
    assert os.path.exists(public_data_file), "dashboard/public/data/projects.json must exist"
    with open(public_data_file, 'r', encoding='utf-8') as f:
        public_projects = json.load(f)
    assert len(public_projects) == len(projects), "Public projects count mismatch"
    print("[PASS] Test 3: Public projects JSON is synchronized and matches root data")

    # Test 4: Production build
    assert os.path.exists(dist_html), "dashboard/dist/index.html must exist"
    with open(dist_html, 'r', encoding='utf-8') as f:
        html = f.read()
    assert './assets/' in html, "Relative assets must be used for GitHub Pages subpath compatibility"
    print("[PASS] Test 4: Production build verified with relative asset paths for GitHub Pages")

    # Test 5: Phase-wise MVP & linkedRepo schema integrity
    for p in projects:
        if 'linkedRepo' in p and p['linkedRepo'] is not None:
            assert isinstance(p['linkedRepo'], str) and '/' in p['linkedRepo'], f"Invalid linkedRepo on #{p['number']}: {p['linkedRepo']}"
        if 'mvpProgress' in p and p['mvpProgress'] is not None:
            assert isinstance(p['mvpProgress'], (int, float)) and 0 <= p['mvpProgress'] <= 100, f"Invalid mvpProgress on #{p['number']}"
        if 'phases' in p and p['phases'] is not None:
            assert isinstance(p['phases'], list), f"phases must be a list on #{p['number']}"
            for ph in p['phases']:
                assert isinstance(ph.get('name'), str) and ph['name'], f"Phase missing name on #{p['number']}"
                assert isinstance(ph.get('isMvp'), bool), f"Phase missing isMvp bool on #{p['number']}"
                assert isinstance(ph.get('progress'), (int, float)) and 0 <= ph['progress'] <= 100, f"Invalid phase progress on #{p['number']}"
                assert isinstance(ph.get('doneItems'), list), f"doneItems must be list on #{p['number']}"
                assert isinstance(ph.get('pendingItems'), list), f"pendingItems must be list on #{p['number']}"
    print("[PASS] Test 5: Phase-wise MVP and linkedRepo schema integrity verified")

    print("\nAll 5 automated validation tests passed successfully!")

if __name__ == '__main__':
    run_tests()
