import React from 'react';
import { Project } from '../types/project';
import { Folder, Edit3, ArrowUpRight, Layers } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onEdit: (project: Project) => void;
  onTagClick: (tag: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  onEdit,
  onTagClick
}) => {
  return (
    <div
      className="project-card"
      onClick={() => onSelect(project)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect(project);
        }
      }}
    >
      <div className="card-top">
        <span className="project-number-badge">
          #{String(project.number).padStart(2, '0')}
        </span>
        {project.parent && (
          <span className="parent-badge" title={`Parent Ecosystem: ${project.parent}`}>
            {project.parent}
          </span>
        )}
      </div>

      <div>
        <h3 className="project-card-title">{project.name}</h3>
        <span className="category-tag" style={{ marginTop: '6px' }}>
          <Layers size={13} />
          {project.category}
        </span>
      </div>

      <p className="project-card-desc">
        {project.description || 'No description provided.'}
      </p>

      {project.tags && project.tags.length > 0 && (
        <div className="tag-list" onClick={(e) => e.stopPropagation()}>
          {project.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="tag-chip"
              onClick={() => onTagClick(tag)}
              title={`Filter by tag: ${tag}`}
            >
              #{tag}
            </span>
          ))}
          {project.tags.length > 4 && (
            <span className="tag-chip">+{project.tags.length - 4}</span>
          )}
        </div>
      )}

      <div className="card-footer" onClick={(e) => e.stopPropagation()}>
        <span className="folder-path" title={`Repository folder: ${project.folder}`}>
          <Folder size={12} style={{ display: 'inline', marginRight: '4px' }} />
          {project.folder}
        </span>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(project)}
            title="Edit Project"
            style={{ padding: '4px 8px' }}
          >
            <Edit3 size={14} />
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onSelect(project)}
            title="View Details & README"
            style={{ padding: '4px 8px' }}
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
