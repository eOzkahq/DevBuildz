import React from 'react';
import { Project } from '../types/project';
import { Folder, Edit3, ArrowUpRight, Layers, GitBranch, User, Trash2 } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete?: (project: Project) => Promise<void>;
  onTagClick: (tag: string) => void;
  onEcosystemClick?: (ecosystem: string) => void;
}

export function getStatusBadgeStyle(status: string): { bg: string; color: string; border: string; dot: string } {
  switch (status) {
    case 'In Progress':
      return {
        bg: 'rgba(245, 158, 11, 0.14)',
        color: '#fbbf24',
        border: 'rgba(245, 158, 11, 0.3)',
        dot: '#f59e0b'
      };
    case 'On Hold':
      return {
        bg: 'rgba(148, 163, 184, 0.12)',
        color: '#94a3b8',
        border: 'rgba(148, 163, 184, 0.25)',
        dot: '#64748b'
      };
    case 'Completed':
      return {
        bg: 'rgba(16, 185, 129, 0.14)',
        color: '#34d399',
        border: 'rgba(16, 185, 129, 0.3)',
        dot: '#10b981'
      };
    case 'Planned':
    default:
      return {
        bg: 'rgba(56, 189, 248, 0.12)',
        color: '#38bdf8',
        border: 'rgba(56, 189, 248, 0.25)',
        dot: '#0ea5e9'
      };
  }
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  onEdit,
  onDelete,
  onTagClick,
  onEcosystemClick
}) => {
  const statusStyle = getStatusBadgeStyle(project.status);
  const progress = typeof project.mvpProgress === 'number'
    ? Math.max(0, Math.min(100, project.mvpProgress))
    : (typeof project.progress === 'number' ? Math.max(0, Math.min(100, project.progress)) : 0);
  const activePhase = project.phases?.find(p => p.status !== 'completed') || project.phases?.[0];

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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="project-number-badge">
            #{String(project.number).padStart(2, '0')}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '0.7rem',
              fontWeight: 600,
              background: statusStyle.bg,
              color: statusStyle.color,
              border: `1px solid ${statusStyle.border}`
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: statusStyle.dot
              }}
            />
            {project.status || 'Planned'}
          </span>
        </div>

        {project.parent && (
          <span
            className="parent-badge"
            title={`Parent Ecosystem: ${project.parent}`}
            onClick={(e) => {
              if (onEcosystemClick) {
                e.stopPropagation();
                onEcosystemClick(project.parent!);
              }
            }}
          >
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

      {/* Subtle Progress Bar */}
      <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '8px' }}>
          <span style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {activePhase ? `${activePhase.name}${activePhase.isMvp ? ' (MVP)' : ''}` : 'Progress'}
          </span>
          <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'monospace', fontWeight: 600 }}>
            {progress}%
          </span>
        </div>
        {project.linkedRepo ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.68rem', color: '#38bdf8', marginBottom: '5px' }}>
            <GitBranch size={11} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{project.linkedRepo}</span>
          </div>
        ) : (
          <div style={{ fontSize: '0.68rem', color: '#f59e0b', marginBottom: '5px' }}>
            Pending • No linked repo
          </div>
        )}
        <div
          style={{
            height: '4px',
            background: 'rgba(30, 41, 59, 0.8)',
            borderRadius: '9999px',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background:
                progress === 100
                  ? '#10b981'
                  : progress >= 50
                  ? '#38bdf8'
                  : progress > 0
                  ? '#f59e0b'
                  : 'transparent',
              borderRadius: '9999px',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      </div>

      {project.tags && project.tags.length > 0 && (
        <div className="tag-list" onClick={(e) => e.stopPropagation()} style={{ marginTop: '10px' }}>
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
          {project.addedBy?.username ? (
            <span
              title={`Added by @${project.addedBy.username} (${project.addedBy.devbuildzId})`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.72rem',
                color: '#94a3b8',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {project.addedBy.avatarUrl ? (
                <img
                  src={project.addedBy.avatarUrl}
                  alt={project.addedBy.username}
                  style={{ width: '15px', height: '15px', borderRadius: '50%', flexShrink: 0 }}
                />
              ) : (
                <User size={12} style={{ flexShrink: 0 }} />
              )}
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Added by <strong style={{ color: '#cbd5e1' }}>@{project.addedBy.username}</strong>
              </span>
            </span>
          ) : (
            <span className="folder-path" title={`Repository folder: ${project.folder}`}>
              <Folder size={12} style={{ display: 'inline', marginRight: '4px' }} />
              {project.folder}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          {onDelete && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                if (window.confirm(`Delete Project #${project.number} (${project.name})?`)) {
                  onDelete(project);
                }
              }}
              title="Delete Project"
              style={{ padding: '4px 8px', color: '#f87171' }}
            >
              <Trash2 size={14} />
            </button>
          )}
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
