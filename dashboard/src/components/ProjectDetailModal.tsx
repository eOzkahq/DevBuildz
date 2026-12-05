import React, { useState } from 'react';
import { Project, GitHubAuth } from '../types/project';
import { MarkdownViewer } from './MarkdownViewer';
import { getStatusBadgeStyle } from './ProjectCard';
import {
  X,
  Edit3,
  Folder,
  Layers,
  Tags,
  FileText,
  Code2,
  Network,
  Activity,
  GitBranch,
  CheckCircle2,
  Circle,
  ExternalLink,
  Rocket,
  Loader2
} from 'lucide-react';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
  onEdit: (project: Project) => void;
  auth?: GitHubAuth;
  onKickoffRepo?: (project: Project) => Promise<void>;
}

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onEdit,
  auth,
  onKickoffRepo
}) => {
  const [activeTab, setActiveTab] = useState<'readme' | 'raw'>('readme');
  const [kickingOff, setKickingOff] = useState(false);
  const [kickoffError, setKickoffError] = useState<string | null>(null);

  if (!project) return null;

  const statusStyle = getStatusBadgeStyle(project.status);
  const progress = typeof project.mvpProgress === 'number'
    ? Math.max(0, Math.min(100, project.mvpProgress))
    : (typeof project.progress === 'number' ? Math.max(0, Math.min(100, project.progress)) : 0);

  const handleKickoff = async () => {
    if (!onKickoffRepo) return;
    setKickingOff(true);
    setKickoffError(null);
    try {
      await onKickoffRepo(project);
    } catch (err: any) {
      setKickoffError(err.message || 'Failed to create repository on GitHub.');
    } finally {
      setKickingOff(false);
    }
  };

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
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                  fontSize: '0.78rem',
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

            <div>
              <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                <Activity size={11} style={{ display: 'inline', marginRight: '4px' }} />
                Progress
              </span>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: progress === 100 ? '#34d399' : '#38bdf8' }}>
                {progress}%
              </span>
            </div>

            {project.addedBy?.username && (
              <div>
                <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                  Added By
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {project.addedBy.avatarUrl && (
                    <img
                      src={project.addedBy.avatarUrl}
                      alt={project.addedBy.username}
                      style={{ width: '18px', height: '18px', borderRadius: '50%' }}
                    />
                  )}
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9' }}>
                    @{project.addedBy.username}
                  </span>
                  <span style={{ fontSize: '0.68rem', fontFamily: 'monospace', color: '#38bdf8', background: 'rgba(56, 189, 248, 0.12)', padding: '1px 6px', borderRadius: '9999px' }}>
                    {project.addedBy.devbuildzId}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Minimal Horizontal Progress Bar */}
          <div style={{
            background: 'rgba(7, 11, 20, 0.4)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8' }}>
                Project Completion Progress
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f1f5f9' }}>
                {progress}%
              </span>
            </div>
            <div style={{
              height: '6px',
              background: 'rgba(30, 41, 59, 0.8)',
              borderRadius: '9999px',
              overflow: 'hidden'
            }}>
              <div
                style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: progress === 100 ? '#10b981' : progress >= 50 ? '#38bdf8' : progress > 0 ? '#f59e0b' : 'transparent',
                  borderRadius: '9999px',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>

            {/* Linked GitHub Repo & Kickoff Action */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {project.linkedRepo ? (
                <a
                  href={project.repoUrl || `https://github.com/${project.linkedRepo}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: '#38bdf8', textDecoration: 'none' }}
                >
                  <GitBranch size={14} />
                  <span>Linked Repo: <strong>{project.linkedRepo}</strong></span>
                  <ExternalLink size={12} />
                </a>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#f59e0b' }}>
                  Pending: No GitHub repository linked yet
                </span>
              )}

              {!project.linkedRepo && auth?.authenticated && auth?.token && onKickoffRepo && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleKickoff}
                  disabled={kickingOff}
                >
                  {kickingOff ? <Loader2 size={14} className="animate-spin" /> : <Rocket size={14} />}
                  <span>{kickingOff ? 'Creating Repo...' : 'Kickoff on GitHub'}</span>
                </button>
              )}
            </div>
            {kickoffError && (
              <div style={{ marginTop: '8px', fontSize: '0.78rem', color: '#fca5a5' }}>
                {kickoffError}
              </div>
            )}
          </div>

          {/* Phase-Wise MVP Breakdown (What's Done vs What's Left) */}
          {project.phases && project.phases.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700, display: 'block', marginBottom: '10px' }}>
                Phase-Wise MVP Breakdown
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {project.phases.map((phase, idx) => (
                  <div
                    key={`${phase.name}-${idx}`}
                    style={{
                      background: 'rgba(15, 23, 42, 0.7)',
                      border: '1px solid rgba(56, 189, 248, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 14px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <strong style={{ fontSize: '0.88rem', color: '#f1f5f9' }}>{phase.name}</strong>
                        {phase.isMvp && (
                          <span style={{ fontSize: '0.66rem', fontWeight: 700, padding: '1px 7px', borderRadius: '9999px', background: 'rgba(16, 185, 129, 0.18)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.35)' }}>
                            MVP
                          </span>
                        )}
                      </div>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: phase.progress === 100 ? '#34d399' : '#38bdf8' }}>
                        {phase.progress}% ({phase.doneItems.length}/{phase.doneItems.length + phase.pendingItems.length})
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#34d399', marginBottom: '4px', textTransform: 'uppercase' }}>
                          Done ({phase.doneItems.length})
                        </div>
                        {phase.doneItems.length === 0 ? (
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>None completed yet</span>
                        ) : (
                          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {phase.doneItems.map((item) => (
                              <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: '#94a3b8' }}>
                                <CheckCircle2 size={12} color="#10b981" style={{ flexShrink: 0 }} />
                                <span style={{ textDecoration: 'line-through' }}>{item.title}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div>
                        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#fbbf24', marginBottom: '4px', textTransform: 'uppercase' }}>
                          What&apos;s Left ({phase.pendingItems.length})
                        </div>
                        {phase.pendingItems.length === 0 ? (
                          <span style={{ fontSize: '0.75rem', color: '#34d399' }}>All items complete!</span>
                        ) : (
                          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                            {phase.pendingItems.map((item) => (
                              <li key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.76rem', color: '#e2e8f0' }}>
                                <Circle size={12} color="#f59e0b" style={{ flexShrink: 0 }} />
                                {item.url ? (
                                  <a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#e2e8f0', textDecoration: 'none' }}>
                                    {item.title}
                                  </a>
                                ) : (
                                  <span>{item.title}</span>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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
