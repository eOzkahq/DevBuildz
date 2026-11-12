import React from 'react';
import { ResourceItem, ResourceStatus } from '../types/resource';
import { Ecosystem } from '../types/project';
import { ExternalLink, Edit3, Trash2, Network, FileText } from 'lucide-react';

interface ResourceCardProps {
  resource: ResourceItem;
  ecosystems: Ecosystem[];
  onEdit: (resource: ResourceItem) => void;
  onDelete: (resource: ResourceItem) => void;
  onTagClick?: (tag: string) => void;
  onCategoryClick?: (category: string) => void;
}

export function getResourceStatusStyle(status: ResourceStatus): { bg: string; color: string; border: string; dot: string } {
  switch (status) {
    case 'Useful':
      return {
        bg: 'rgba(16, 185, 129, 0.14)',
        color: '#34d399',
        border: 'rgba(16, 185, 129, 0.3)',
        dot: '#10b981'
      };
    case 'Evaluating':
      return {
        bg: 'rgba(245, 158, 11, 0.14)',
        color: '#fbbf24',
        border: 'rgba(245, 158, 11, 0.3)',
        dot: '#f59e0b'
      };
    case 'Archived':
      return {
        bg: 'rgba(148, 163, 184, 0.12)',
        color: '#94a3b8',
        border: 'rgba(148, 163, 184, 0.25)',
        dot: '#64748b'
      };
    case 'Discovered':
    default:
      return {
        bg: 'rgba(56, 189, 248, 0.12)',
        color: '#38bdf8',
        border: 'rgba(56, 189, 248, 0.25)',
        dot: '#0ea5e9'
      };
  }
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  ecosystems,
  onEdit,
  onDelete,
  onTagClick,
  onCategoryClick
}) => {
  const statusStyle = getResourceStatusStyle(resource.status);
  const ecosystem = ecosystems.find(e => e.id === resource.ecosystemId);

  // Format hostname preview for clean display
  let domain = '';
  try {
    const parsed = new URL(resource.url);
    domain = parsed.hostname.replace(/^www\./, '');
  } catch {
    domain = resource.url;
  }

  return (
    <div className="project-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '260px' }}>
      {/* Top Header Row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
          {/* Category Pill */}
          <button
            type="button"
            className="category-pill"
            style={{ cursor: onCategoryClick ? 'pointer' : 'default', fontSize: '0.72rem', padding: '2px 8px' }}
            onClick={(e) => {
              e.stopPropagation();
              if (onCategoryClick) onCategoryClick(resource.category);
            }}
          >
            {resource.category}
          </button>

          {/* Ecosystem Badge if associated */}
          {ecosystem && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.68rem',
                fontWeight: 600,
                color: '#a855f7',
                background: 'rgba(168, 85, 247, 0.12)',
                border: '1px solid rgba(168, 85, 247, 0.25)',
                padding: '2px 7px',
                borderRadius: '12px'
              }}
            >
              <Network size={10} />
              {ecosystem.name}
            </span>
          )}
        </div>

        {/* Status Badge */}
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: statusStyle.color,
            backgroundColor: statusStyle.bg,
            border: `1px solid ${statusStyle.border}`,
            padding: '2px 8px',
            borderRadius: '12px',
            flexShrink: 0
          }}
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: statusStyle.dot
            }}
          />
          {resource.status}
        </span>
      </div>

      {/* Resource Title */}
      <h3
        style={{
          fontSize: '1.05rem',
          fontWeight: 700,
          color: '#f8fafc',
          marginBottom: '6px',
          lineHeight: '1.4'
        }}
      >
        {resource.name}
      </h3>

      {/* Description */}
      <p
        style={{
          fontSize: '0.82rem',
          color: '#94a3b8',
          lineHeight: '1.5',
          marginBottom: '12px',
          flex: 1,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden'
        }}
      >
        {resource.description || 'No description provided.'}
      </p>

      {/* Personal/Team Notes snippet if present */}
      {resource.notes && (
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.6)',
            border: '1px solid rgba(51, 65, 85, 0.5)',
            borderRadius: '6px',
            padding: '6px 10px',
            fontSize: '0.75rem',
            color: '#cbd5e1',
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '6px'
          }}
        >
          <FileText size={13} style={{ flexShrink: 0, marginTop: '2px', color: '#38bdf8' }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {resource.notes}
          </span>
        </div>
      )}

      {/* Tags */}
      {resource.tags && resource.tags.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '14px' }}>
          {resource.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className="tag-pill"
              style={{ fontSize: '0.68rem', padding: '1px 6px' }}
              onClick={(e) => {
                e.stopPropagation();
                if (onTagClick) onTagClick(tag);
              }}
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Card Footer Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid rgba(51, 65, 85, 0.5)',
          paddingTop: '10px',
          marginTop: 'auto'
        }}
      >
        {/* Open Original Link */}
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-sm"
          style={{
            padding: '4px 8px',
            fontSize: '0.75rem',
            color: '#38bdf8',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px'
          }}
          title={`Open ${resource.url}`}
        >
          <span>{domain}</span>
          <ExternalLink size={13} />
        </a>

        {/* Edit / Delete Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(resource);
            }}
            title="Edit Resource"
            style={{ padding: '5px', color: '#94a3b8' }}
          >
            <Edit3 size={14} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(resource);
            }}
            title="Delete Resource"
            style={{ padding: '5px', color: '#f87171' }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
