import { PhaseTask, ProjectPhase } from '../types/project';

/**
 * Parses Markdown headings (e.g. "## Phase 1: MVP", "### MVP Checklist")
 * and GitHub-style task list items (- [x] / - [ ]) into structured ProjectPhase[].
 */
export function parsePhasesFromMarkdown(markdown: string, repoUrl?: string): ProjectPhase[] {
  if (!markdown || !markdown.trim()) return [];

  const lines = markdown.split(/\r?\n/);
  const phases: ProjectPhase[] = [];

  let currentPhaseName: string | null = null;
  let doneItems: PhaseTask[] = [];
  let pendingItems: PhaseTask[] = [];
  let taskIndex = 0;

  const flushPhase = () => {
    if (!currentPhaseName) return;
    const total = doneItems.length + pendingItems.length;
    if (total === 0) return;

    const progress = Math.round((doneItems.length / total) * 100);
    const status: ProjectPhase['status'] =
      progress === 100 ? 'completed' : progress > 0 ? 'in_progress' : 'pending';
    const isMvp = /mvp|phase\s*1|milestone\s*1|core/i.test(currentPhaseName);

    phases.push({
      name: currentPhaseName,
      isMvp,
      status,
      progress,
      doneItems,
      pendingItems,
      url: repoUrl
    });
  };

  const headingRegex = /^#{1,4}\s+(.+)$/;
  const phaseHeadingHint = /(phase\s*\d+|mvp|milestone|roadmap|stage\s*\d+|v\d+(\.\d+)?)/i;
  const taskRegex = /^\s*[-*]\s+\[([ xX])\]\s+(.+)$/;

  for (const line of lines) {
    const headingMatch = line.match(headingRegex);
    if (headingMatch) {
      const headingText = headingMatch[1].trim();
      if (phaseHeadingHint.test(headingText)) {
        flushPhase();
        currentPhaseName = headingText;
        doneItems = [];
        pendingItems = [];
      } else if (currentPhaseName && (doneItems.length > 0 || pendingItems.length > 0)) {
        // Non-phase heading encountered after collecting tasks
        flushPhase();
        currentPhaseName = null;
        doneItems = [];
        pendingItems = [];
      }
      continue;
    }

    const taskMatch = line.match(taskRegex);
    if (taskMatch) {
      if (!currentPhaseName) {
        currentPhaseName = 'MVP Checklist';
      }
      taskIndex += 1;
      const completed = taskMatch[1].toLowerCase() === 'x';
      const title = taskMatch[2].trim();
      const task: PhaseTask = {
        id: `md-${taskIndex}`,
        title,
        completed,
        url: repoUrl,
        source: 'markdown'
      };
      if (completed) {
        doneItems.push(task);
      } else {
        pendingItems.push(task);
      }
    }
  }

  flushPhase();
  return phases;
}

/**
 * Computes overall completion percentage (0-100) across ALL phases.
 */
export function computeOverallProgress(phases?: ProjectPhase[]): number | undefined {
  if (!phases || phases.length === 0) return undefined;

  let totalDone = 0;
  let totalTasks = 0;
  for (const phase of phases) {
    totalDone += phase.doneItems.length;
    totalTasks += phase.doneItems.length + phase.pendingItems.length;
  }

  if (totalTasks === 0) {
    const avg = phases.reduce((acc, p) => acc + p.progress, 0) / phases.length;
    return Math.round(avg);
  }
  return Math.round((totalDone / totalTasks) * 100);
}

/**
 * Computes aggregate MVP completion percentage (0-100) from MVP-flagged phases.
 */
export function computeMvpProgress(phases?: ProjectPhase[]): number | undefined {
  if (!phases || phases.length === 0) return undefined;
  const mvpPhases = phases.filter((p) => p.isMvp);
  const targetPhases = mvpPhases.length > 0 ? mvpPhases : phases;

  let totalDone = 0;
  let totalTasks = 0;
  for (const phase of targetPhases) {
    totalDone += phase.doneItems.length;
    totalTasks += phase.doneItems.length + phase.pendingItems.length;
  }

  if (totalTasks === 0) {
    const avg = targetPhases.reduce((acc, p) => acc + p.progress, 0) / targetPhases.length;
    return Math.round(avg);
  }
  return Math.round((totalDone / totalTasks) * 100);
}
