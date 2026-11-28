#!/usr/bin/env python3
"""
Discovers all numbered project folders in DevBuildz repository,
extracts metadata from README.md and root README.md,
and updates data/projects.json and dashboard/public/data/projects.json.
"""

import os
import re
import json

def sync_projects():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    readme_path = os.path.join(base_dir, 'README.md')
    data_dir = os.path.join(base_dir, 'data')
    projects_json_path = os.path.join(data_dir, 'projects.json')
    dashboard_public_data_dir = os.path.join(base_dir, 'dashboard', 'public', 'data')
    dashboard_projects_json_path = os.path.join(dashboard_public_data_dir, 'projects.json')

    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(dashboard_public_data_dir, exist_ok=True)

    # 1. Parse table from root README.md
    table_map = {}
    if os.path.exists(readme_path):
        with open(readme_path, 'r', encoding='utf-8', errors='ignore') as f:
            for line in f:
                line = line.strip()
                if line.startswith('|') and not line.startswith('|---') and not line.startswith('| #'):
                    parts = [p.strip() for p in line.split('|')[1:-1]]
                    if len(parts) >= 4 and parts[0].isdigit():
                        table_map[int(parts[0])] = {
                            'name': parts[1],
                            'category': parts[2],
                            'status': parts[3]
                        }

    # 2. Existing projects metadata to preserve any manually added tags or notes
    existing_map = {}
    if os.path.exists(projects_json_path):
        try:
            with open(projects_json_path, 'r', encoding='utf-8') as f:
                existing_list = json.load(f)
                for item in existing_list:
                    if isinstance(item, dict) and 'number' in item:
                        existing_map[item['number']] = item
        except Exception:
            pass

    # 3. Discover numbered folders
    projects = []
    folder_pattern = re.compile(r'^(\d+)-(.*)$')

    for item in sorted(os.listdir(base_dir)):
        item_path = os.path.join(base_dir, item)
        m = folder_pattern.match(item)
        if os.path.isdir(item_path) and m:
            num = int(m.group(1))
            folder = item
            proj_readme_path = os.path.join(item_path, 'README.md')
            readme_content = ''
            if os.path.exists(proj_readme_path):
                with open(proj_readme_path, 'r', encoding='utf-8', errors='ignore') as f:
                    readme_content = f.read()

            t_info = table_map.get(num, {})
            name = t_info.get('name', '')
            category = t_info.get('category', '')
            status = t_info.get('status', '')

            # Extract name from README if needed
            if not name and readme_content:
                first_line = readme_content.split('\n')[0].strip()
                clean_name = re.sub(r'^#\s*(Project\s*\d+\s*[—\-:]\s*)?', '', first_line).strip()
                if clean_name:
                    name = clean_name
                else:
                    name = m.group(2).replace('-', ' ').title()
            if not name:
                name = m.group(2).replace('-', ' ').title()

            # Extract category
            cat_match = re.search(r'\*\*(?:Category|Track):\*\*\s*([^\n\r]+)', readme_content)
            if cat_match:
                category = cat_match.group(1).strip()
            elif not category:
                sub_match = re.search(r'^###\s+([^\n\r]+)', readme_content, re.MULTILINE)
                if sub_match and not sub_match.group(1).lower().startswith('a '):
                    category = sub_match.group(1).strip()
                else:
                    category = 'General'

            # Extract status
            stat_match = re.search(r'\*\*Status:\*\*\s*([^\n\r]+)', readme_content)
            if stat_match:
                status = stat_match.group(1).strip()
            elif not status:
                status = 'Concept'

            # Detect parent relationships
            parent = None
            if re.search(r'VIBHU', readme_content, re.IGNORECASE) and ('component' in readme_content.lower() or 'part of' in readme_content.lower()):
                parent = 'VIBHU'
            elif re.search(r'Zenoska', readme_content, re.IGNORECASE) and ('component' in readme_content.lower() or 'part of' in readme_content.lower() or 'zenoska' in category.lower()):
                parent = 'Zenoska'
            elif re.search(r'CodeAtlas', readme_content, re.IGNORECASE) and ('component' in readme_content.lower() or 'part of' in readme_content.lower() or 'codeatlas' in category.lower()):
                parent = 'CodeAtlas'

            # Extract overview description
            overview_match = re.search(r'##\s*(?:Overview|Summary)\s*\n+(.*?)(?=\n##|\Z)', readme_content, re.DOTALL)
            description = ''
            if overview_match:
                paras = [p.strip() for p in overview_match.group(1).split('\n\n') if p.strip() and not p.strip().startswith('#')]
                description = ' '.join(paras[:2])
                description = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', description)
                description = re.sub(r'\s+', ' ', description).strip()
            if not description:
                description = f'Project {num}: {name}. {category}.'

            # Extract / merge tags
            raw_tags = set()
            for cat_part in re.split(r'[/&,]', category):
                clean_part = cat_part.strip()
                if clean_part and clean_part.lower() not in ['unclear', 'general', 'needs clarification', 'needs scope definition']:
                    raw_tags.add(clean_part)
            
            if parent:
                raw_tags.add(parent)

            # Check if existing has user tags
            if num in existing_map and 'tags' in existing_map[num]:
                for t in existing_map[num]['tags']:
                    if t:
                        raw_tags.add(t)

            tags = sorted(list(raw_tags))

            # Preserve status, progress, and GitHub phase-wise MVP sync metadata
            progress = 0
            existing_extra = {}
            if num in existing_map:
                existing_proj = existing_map[num]
                if 'status' in existing_proj and existing_proj['status'] in ['Planned', 'In Progress', 'On Hold', 'Completed']:
                    status = existing_proj['status']
                if 'progress' in existing_proj:
                    progress = existing_proj['progress']
                for key in ('linkedRepo', 'repoUrl', 'lastSyncedAt', 'lastCommitAt', 'phases', 'mvpProgress'):
                    if key in existing_proj and existing_proj[key] is not None:
                        existing_extra[key] = existing_proj[key]

            if status not in ['Planned', 'In Progress', 'On Hold', 'Completed']:
                status = 'Planned'

            project_entry = {
                'number': num,
                'name': name,
                'folder': folder,
                'category': category,
                'status': status,
                'progress': progress,
                'parent': parent,
                'description': description[:250] + ('...' if len(description) > 250 else ''),
                'tags': tags,
                'readme': readme_content
            }
            project_entry.update(existing_extra)
            projects.append(project_entry)

    # Sort by project number
    projects.sort(key=lambda p: p['number'])

    with open(projects_json_path, 'w', encoding='utf-8') as f:
        json.dump(projects, f, indent=2, ensure_ascii=False)
    
    with open(dashboard_projects_json_path, 'w', encoding='utf-8') as f:
        json.dump(projects, f, indent=2, ensure_ascii=False)

    print(f'Successfully synchronized {len(projects)} projects to {projects_json_path} and {dashboard_projects_json_path}')

if __name__ == '__main__':
    sync_projects()
