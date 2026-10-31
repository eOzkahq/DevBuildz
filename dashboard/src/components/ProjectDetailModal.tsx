import React, { useState } from 'react';
import { Project } from '../types/project';
import { MarkdownViewer } from './MarkdownViewer';
import { X, Edit3, Folder, Layers, Tags, FileText, Code2, Network } from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onEdit: (project: Project) => void;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onEdit
}) => {
  const [activeTab, setActiveTab] = useState<'readme' | 'raw'>('readme');

  if (!project) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '900px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span className="project-number-badge">
              #{String(project.number).padStart(2, '0')}
            </span>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{project.name}</h2>
            {project.parent && (
              <span className="parent-badge">
                <Network size={12} style={{ display: 'inline', marginRight: '4px' }} />
                Part of {project.parent}
              </span>
            )}
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} title="Close">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Metadata Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '12px',
            background: 'rgba(7, 11, 20, 0.6)',
            padding: '16px',
            borderRadius: '10px',
            marginBottom: '20px',
            border: '1px solid rgba(56, 189, 248, 0.1)'
          }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                <Layers size={11} style={{ display: 'inline', marginRight: '4px' }} />
                Category
              </span>
              <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#f1f5f9' }}>
                {project.category}
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                <Folder size={11} style={{ display: 'inline', marginRight: '4px' }} />
                Repository Folder
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: '#38bdf8' }}>
                {project.folder}/
              </span>
            </div>

            <div>
              <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Status
              </span>
              <span style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
                {project.status || 'Concept'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '20px' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '6px' }}>
              Project Summary
            </span>
            <p style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: '1.6' }}>
              {project.description}
            </p>
          </div>

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                <Tags size={12} style={{ display: 'inline', marginRight: '4px' }} />
                Tags
              </span>
              <div className="tag-list">
                {project.tags.map((tag) => (
                  <span key={tag} className="tag-chip" style={{ fontSize: '0.76rem' }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* README Tabs */}
          <div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(148, 163, 184, 0.15)',
              paddingBottom: '10px',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className={`btn btn-sm ${activeTab === 'readme' ? 'btn-secondary' : 'btn-ghost'}`}
                  onClick={() => setActiveTab('readme')}
                >
                  <FileText size={14} />
                  README Documentation
                </button>
                <button
                  className={`btn btn-sm ${activeTab === 'raw' ? 'btn-secondary' : 'btn-ghost'}`}
                  onClick={() => setActiveTab('raw')}
                >
                  <Code2 size={14} />
                  Raw Markdown
                </button>
              </div>

              <span style={{ fontSize: '0.75rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                {project.folder}/README.md
              </span>
            </div>

            {activeTab === 'readme' ? (
              <div style={{
                background: 'rgba(7, 11, 20, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '24px',
                borderRadius: '12px'
              }}>
                <MarkdownViewer content={project.readme} />
              </div>
            ) : (
              <pre style={{
                background: '#020617',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '16px',
                borderRadius: '8px',
                overflowX: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                color: '#94a3b8',
                whiteSpace: 'pre-wrap'
              }}>
                {project.readme}
              </pre>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={() => { onClose(); onEdit(project); }}>
            <Edit3 size={15} />
            Edit Project
          </button>
        </div>
      </div>
    </div>
  );
};
