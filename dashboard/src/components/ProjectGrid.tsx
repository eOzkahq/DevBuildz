import React from 'react';
import { Project } from '../types/project';
import { ProjectCard } from './ProjectCard';
import { SearchX } from 'lucide-react';

interface ProjectGridProps {
  projects: Project[];
  totalCount: number;
  onSelectProject: (project: Project) => void;
  onEditProject: (project: Project) => void;
  onDeleteProject?: (project: Project) => Promise<void>;
  onTagClick: (tag: string) => void;
  onClearFilters: () => void;
}

export const ProjectGrid: React.FC<ProjectGridProps> = ({
  projects,
  totalCount,
  onSelectProject,
  onEditProject,
  onDeleteProject,
  onTagClick,
  onClearFilters
}) => {
  if (projects.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '60px 20px',
        background: 'rgba(14, 22, 38, 0.4)',
        border: '1px dashed rgba(148, 163, 184, 0.2)',
        borderRadius: '16px',
        marginTop: '20px'
      }}>
        <SearchX size={44} style={{ color: '#64748b', margin: '0 auto 16px auto', display: 'block' }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>No matching projects found</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '20px' }}>
          Try clearing your search query or removing active category/tag filters.
        </p>
        <button className="btn btn-secondary" onClick={onClearFilters}>
          Clear All Filters
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
          Showing <strong>{projects.length}</strong> of <strong>{totalCount}</strong> projects
        </span>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard
            key={`${project.number}-${project.folder}`}
            project={project}
            onSelect={onSelectProject}
            onEdit={onEditProject}
            onDelete={onDeleteProject}
            onTagClick={onTagClick}
          />
        ))}
      </div>
    </div>
  );
};
