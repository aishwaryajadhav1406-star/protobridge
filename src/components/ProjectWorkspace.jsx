import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const STAGES = ['Discovery', 'Prototyping', 'Testing', 'Completed'];

export default function ProjectWorkspace({
  activeRole,
  onSwitchRole,
  projects,
  challenges,
  teams,
  demoFocusId,
  demoHighlightMode,
  onToggleMilestone,
  onAddMilestone,
  onUpdateStage,
  onAddSubmission,
  onAddFeedback,
}) {
  const [selectedProjectId, setSelectedProjectId] = useState(
    projects[0]?.id || null
  );
  const [milestoneInputs, setMilestoneInputs] = useState({});
  const [submissionForms, setSubmissionForms] = useState({});
  const [feedbackForms, setFeedbackForms] = useState({});

  const activeProject =
    (demoFocusId && projects.find((p) => p.id === demoFocusId)) ||
    projects.find((p) => p.id === selectedProjectId) ||
    projects[0] ||
    null;

  function handleAddMilestone(e, projectId) {
    e.preventDefault();
    const draft = milestoneInputs[projectId] || { title: '', dueDate: '' };
    if (!draft.title.trim()) return;

    onAddMilestone(projectId, {
      id: generateId('ms'),
      title: draft.title.trim(),
      dueDate: draft.dueDate || '2026-04-30',
      completed: false,
    });

    setMilestoneInputs({
      ...milestoneInputs,
      [projectId]: { title: '', dueDate: '' },
    });
  }

  function handleSubmissionSubmit(e, projectId) {
    e.preventDefault();
    const draft = submissionForms[projectId] || {
      version: '',
      summary: '',
      demoLink: '',
    };
    if (!draft.version.trim() || !draft.summary.trim()) return;

    onAddSubmission(projectId, {
      id: generateId('sub'),
      version: draft.version.trim(),
      summary: draft.summary.trim(),
      demoLink: draft.demoLink.trim() || 'https://example.com/prototype-demo',
      submittedAt: todayDateString(),
    });

    setSubmissionForms({
      ...submissionForms,
      [projectId]: { version: '', summary: '', demoLink: '' },
    });
  }

  function handleFeedbackSubmit(e, projectId, defaultAuthor) {
    e.preventDefault();
    const draft = feedbackForms[projectId] || {
      author: defaultAuthor,
      rating: 5,
      comment: '',
    };
    if (!draft.comment.trim()) return;

    onAddFeedback(projectId, {
      id: generateId('fb'),
      author: (draft.author || defaultAuthor).trim(),
      rating: Number(draft.rating) || 5,
      comment: draft.comment.trim(),
      createdAt: todayDateString(),
    });

    setFeedbackForms({
      ...feedbackForms,
      [projectId]: { author: defaultAuthor, rating: 5, comment: '' },
    });
  }

  if (projects.length === 0) {
    return (
      <section className="module-section">
        <div className="page-header">
          <div>
            <h2 className="page-title">Project Workspace</h2>
            <p className="page-subtitle">
              Track collaboration timelines, prototype builds, and mentor evaluations.
            </p>
          </div>
        </div>
        <div className="panel empty-state">
          <p>
            No active project workspaces yet. Accept a student team application in Problem Exchange to initialize one.
          </p>
        </div>
      </section>
    );
  }

  const challenge = challenges.find((c) => c.id === activeProject.challengeId);
  const team = teams.find((t) => t.id === activeProject.teamId);

  const totalMs = activeProject.milestones.length;
  const doneMs = activeProject.milestones.filter((m) => m.completed).length;
  const progressPct = totalMs > 0 ? Math.round((doneMs / totalMs) * 100) : 0;
  const currentStageIndex = Math.max(0, STAGES.indexOf(activeProject.stage));

  const avgProjectRating =
    activeProject.feedback.length > 0
      ? (
        activeProject.feedback.reduce(
          (sum, f) => sum + Number(f.rating || 0),
          0
        ) / activeProject.feedback.length
      ).toFixed(1)
      : '—';

  const msDraft = milestoneInputs[activeProject.id] || {
    title: '',
    dueDate: '',
  };
  const subDraft = submissionForms[activeProject.id] || {
    version: '',
    summary: '',
    demoLink: '',
  };
  const defaultAuthor = challenge
    ? `${challenge.postedBy} (${challenge.company})`
    : 'Industry Mentor';
  const fbDraft = feedbackForms[activeProject.id] || {
    author: defaultAuthor,
    rating: 5,
    comment: '',
  };

  return (
    <section className="module-section">
      <div className="page-header">
        <div>
          <h2 className="page-title">Project Workspace</h2>
          <p className="page-subtitle">
            Structured execution timeline, milestone tracking, build logs, and industry evaluation.
          </p>
        </div>
      </div>

      {/* Active Workspace Selector Strip */}
      <div className="project-selector-strip" role="tablist" aria-label="Active collaboration projects">
        {projects.map((prj) => {
          const prjTeam = teams.find((t) => t.id === prj.teamId);
          const prjDone = prj.milestones.filter((m) => m.completed).length;
          const prjPct =
            prj.milestones.length > 0
              ? Math.round((prjDone / prj.milestones.length) * 100)
              : 0;
          const isSelected = prj.id === activeProject.id;

          return (
            <button
              key={prj.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`project-select-tab ${isSelected ? 'active' : ''}`}
              onClick={() => setSelectedProjectId(prj.id)}
            >
              <div className="roster-item-top">
                <strong style={{ fontSize: '13.5px' }}>{prj.title}</strong>
              </div>
              <div className="roster-item-top">
                <span className="roster-item-sub">
                  {prjTeam ? prjTeam.name : 'Student Team'}
                </span>
                <span className="mono-num muted-text">
                  {prj.stage} &bull; {prjPct}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Project Overview & Stage Timeline */}
      <div className="panel panel-pad">
        <div className="roster-item-top" style={{ flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span className="kpi-label">
              {challenge ? challenge.company : 'Industry Partner'} &bull; Team:{' '}
              {team ? team.name : 'Student Team'}
            </span>
            <h3 className="page-title" style={{ fontSize: '20px', marginTop: '2px' }}>
              {activeProject.title}
            </h3>
          </div>

          <div className="row-actions">
            <span className="tech-tag">
              Milestones: <strong className="mono-num">{doneMs}/{totalMs}</strong>
            </span>
            <span className="tech-tag teal">
              Completion: <strong className="mono-num">{progressPct}%</strong>
            </span>
            <span className="tech-tag">
              Mentor Rating: <strong className="mono-num">{avgProjectRating}/5</strong>
            </span>
          </div>
        </div>

        <div className="chart-track" style={{ marginTop: '14px' }}>
          <div
            className="chart-fill-forest"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="stage-stepper" aria-label="Project delivery stage">
          {STAGES.map((stage, idx) => {
            const stateClass =
              idx === currentStageIndex
                ? 'current'
                : idx < currentStageIndex
                  ? 'passed'
                  : '';
            return (
              <button
                key={stage}
                type="button"
                className={`stage-step ${stateClass}`}
                onClick={() => onUpdateStage(activeProject.id, stage)}
                title={`Set project stage to ${stage}`}
              >
                {idx + 1}. {stage}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Grid: Milestones + Submissions & Evaluation */}
      <div className="workspace-grid">
        {/* Left: Milestone Checklist Table */}
        <div
          className={`panel ${
            demoHighlightMode === 'step-5' ? 'demo-focus-panel' : ''
          }`}
        >
          <div className="panel-header">
            <h3 className="panel-title">
              Milestone Timeline ({doneMs}/{totalMs} completed)
            </h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '44px' }}>Done</th>
                  <th>Milestone Deliverable</th>
                  <th>Target Date</th>
                </tr>
              </thead>
              <tbody>
                {activeProject.milestones.map((ms) => (
                  <tr key={ms.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={ms.completed}
                        aria-label={`Mark ${ms.title} completed`}
                        onChange={() =>
                          onToggleMilestone(activeProject.id, ms.id)
                        }
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                    </td>
                    <td>
                      <span className={ms.completed ? 'milestone-done' : ''}>
                        {ms.title}
                      </span>
                    </td>
                    <td className="mono-num">{ms.dueDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="panel-body" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <form
              className="inline-form-row"
              onSubmit={(e) => handleAddMilestone(e, activeProject.id)}
            >
              <input
                type="text"
                placeholder="Add milestone deliverable..."
                value={msDraft.title}
                onChange={(e) =>
                  setMilestoneInputs({
                    ...milestoneInputs,
                    [activeProject.id]: { ...msDraft, title: e.target.value },
                  })
                }
              />
              <input
                type="date"
                value={msDraft.dueDate}
                onChange={(e) =>
                  setMilestoneInputs({
                    ...milestoneInputs,
                    [activeProject.id]: { ...msDraft, dueDate: e.target.value },
                  })
                }
              />
              <button type="submit" className="btn btn-secondary btn-sm">
                + Add Milestone
              </button>
            </form>
          </div>
        </div>

        {/* Right: Prototype Build Log & Industry Evaluation */}
        <div className="chart-list" style={{ gap: '20px' }}>
          {/* Prototype Build Log */}
          <div
            className={`panel ${
              demoHighlightMode === 'step-5' || demoHighlightMode === 'step-6'
                ? 'demo-focus-panel'
                : ''
            }`}
          >
            <div className="panel-header">
              <h3 className="panel-title">
                Prototype Build Log ({activeProject.submissions.length})
              </h3>
            </div>
            <div className="panel-body">
              {activeProject.submissions.length === 0 ? (
                <p className="muted-text">No prototype builds logged yet.</p>
              ) : (
                <div className="chart-list" style={{ marginBottom: '14px' }}>
                  {activeProject.submissions.map((sub) => (
                    <div key={sub.id} className="inset-box">
                      <div className="roster-item-top">
                        <strong className="mono-num">{sub.version}</strong>
                        <span className="mono-num muted-text">
                          {sub.submittedAt}
                        </span>
                      </div>
                      <p style={{ margin: '6px 0' }}>{sub.summary}</p>
                      <a
                        href={sub.demoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="demo-link"
                      >
                        Open Prototype Demo &rarr;
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {activeRole === 'Student' ? (
                <form
                  className="inset-box"
                  onSubmit={(e) => handleSubmissionSubmit(e, activeProject.id)}
                >
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Log New Prototype Submission
                  </div>
                  <div className="form-grid">
                    <label className="form-field">
                      <span>Build Version *</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g., v1.0 Bench Test"
                        value={subDraft.version}
                        onChange={(e) =>
                          setSubmissionForms({
                            ...submissionForms,
                            [activeProject.id]: {
                              ...subDraft,
                              version: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>Demo URL</span>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={subDraft.demoLink}
                        onChange={(e) =>
                          setSubmissionForms({
                            ...submissionForms,
                            [activeProject.id]: {
                              ...subDraft,
                              demoLink: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                    <label className="form-field full-width">
                      <span>Release Summary *</span>
                      <textarea
                        rows="2"
                        required
                        placeholder="Summarize test metrics or hardware/software changes..."
                        value={subDraft.summary}
                        onChange={(e) =>
                          setSubmissionForms({
                            ...submissionForms,
                            [activeProject.id]: {
                              ...subDraft,
                              summary: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Submit Build
                    </button>
                  </div>
                </form>
              ) : (
                <div className="role-callout">
                  <span>Student role logs prototype builds.</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onSwitchRole('Student')}
                  >
                    Switch to Student
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Industry Evaluation Panel */}
          <div
            className={`panel ${
              demoHighlightMode === 'step-6' ? 'demo-focus-panel' : ''
            }`}
          >
            <div className="panel-header">
              <h3 className="panel-title">
                Industry Mentor Evaluation ({activeProject.feedback.length})
              </h3>
              <span className="mono-num muted-text">
                Avg {avgProjectRating}/5
              </span>
            </div>
            <div className="panel-body">
              {activeProject.feedback.length === 0 ? (
                <p className="muted-text">No industry mentor reviews yet.</p>
              ) : (
                <div className="chart-list" style={{ marginBottom: '14px' }}>
                  {activeProject.feedback.map((fb) => (
                    <div key={fb.id} className="inset-box">
                      <div className="roster-item-top">
                        <strong>{fb.author}</strong>
                        <span className="status-label status-in-progress mono-num">
                          {fb.rating} / 5
                        </span>
                      </div>
                      <p style={{ margin: '6px 0 2px' }}>{fb.comment}</p>
                      <span className="muted-text mono-num">
                        {fb.createdAt}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeRole === 'Industry' ? (
                <form
                  className="inset-box"
                  onSubmit={(e) =>
                    handleFeedbackSubmit(e, activeProject.id, defaultAuthor)
                  }
                >
                  <div className="kpi-label" style={{ marginBottom: '8px' }}>
                    Record Mentor Evaluation
                  </div>
                  <div className="form-grid">
                    <label className="form-field">
                      <span>Reviewer</span>
                      <input
                        type="text"
                        placeholder="Reviewer name & company"
                        value={fbDraft.author}
                        onChange={(e) =>
                          setFeedbackForms({
                            ...feedbackForms,
                            [activeProject.id]: {
                              ...fbDraft,
                              author: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                    <label className="form-field">
                      <span>Score</span>
                      <select
                        value={fbDraft.rating}
                        onChange={(e) =>
                          setFeedbackForms({
                            ...feedbackForms,
                            [activeProject.id]: {
                              ...fbDraft,
                              rating: Number(e.target.value),
                            },
                          })
                        }
                      >
                        <option value={5}>5 / 5 — Production Ready</option>
                        <option value={4}>4 / 5 — Strong Progress</option>
                        <option value={3}>3 / 5 — On Track</option>
                        <option value={2}>2 / 5 — Needs Revision</option>
                        <option value={1}>1 / 5 — Blocked</option>
                      </select>
                    </label>
                    <label className="form-field full-width">
                      <span>Technical Feedback *</span>
                      <textarea
                        rows="2"
                        required
                        placeholder="Provide actionable review notes on prototype accuracy, enclosure, or next sprint..."
                        value={fbDraft.comment}
                        onChange={(e) =>
                          setFeedbackForms({
                            ...feedbackForms,
                            [activeProject.id]: {
                              ...fbDraft,
                              comment: e.target.value,
                            },
                          })
                        }
                      />
                    </label>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-sm">
                      Submit Evaluation
                    </button>
                  </div>
                </form>
              ) : (
                <div className="role-callout">
                  <span>Industry role posts mentor evaluations.</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => onSwitchRole('Industry')}
                  >
                    Switch to Industry
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
