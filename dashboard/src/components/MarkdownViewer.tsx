import React, { useMemo } from 'react';
import { marked } from 'marked';

interface MarkdownViewerProps {
  content: string;
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({ content }) => {
  const html = useMemo(() => {
    try {
      marked.setOptions({
        gfm: true,
        breaks: true
      });
      return marked.parse(content || '*No README content provided.*') as string;
    } catch (err) {
      return '<p class="text-rose-400">Failed to render markdown content.</p>';
    }
  }, [content]);

  return (
    <div
      className="markdown-prose"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
