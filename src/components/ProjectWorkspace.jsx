import { useState } from 'react';
import { generateId, todayDateString } from '../utils/storage';

const STAGES = ['Discovery', 'Prototyping', 'Testing', 'Completed'];

export default function ProjectWorkspace({
  activeRole,
  onSwitchRole,
  projects,
  challenges,
  teams,
  onToggleMilestone,
  onAddMilestone,
  onUpdateStage,
  onAddSubmission,
  onAddFeedback,
}) {
  const [milestoneInputs, setMilestoneInputs] = useState({});
  const [submissionForms, setSubmissionForms] = useState({});
  const [feedbackForms, setFeedbackForms] = useState({});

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

  return (
    <section className="module-section">
      <div className="section-header">
        <div>
          <h2>Project Workspace</h2>
          <p className="section-subtitle">
            Track active prototype milestones, log demo builds, and capture industry partner feedback.
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="card empty-state">
          <p>
            No active projects yet. Accept a student team application in Problem Exchange to open a workspace.
          </p>
        </div>
      ) : (
        <div className="stack-list">
          {projects.map((project) => {
            const challenge = challenges.find(
              (c) => c.id === project.challengeId
            );
            const team = teams.find((t) => t.id === project.teamId);

            const totalMs = project.milestones.length;
            const doneMs = project.milestones.filter((m) => m.completed).length;
            const progressPct =
              totalMs > 0 ? Math.round((doneMs / totalMs) * 100) : 0;

            const msDraft = milestoneInputs[project.id] || {
              title: '',
              dueDate: '',
            };
            const subDraft = submissionForms[project.id] || {
              version: '',
              summary: '',
              demoLink: '',
            };
            const defaultAuthor = challenge
              ? `${challenge.postedBy} (${challenge.company})`
              : 'Industry Mentor';
            const fbDraft = feedbackForms[project.id] || {
              author: defaultAuthor,
              rating: 5,
              comment: '',
            };

            return (
              <article key={project.id} className="card workspace-card">
                <div className="workspace-header">
                  <div>
                    <div className="match-kicker">
                      {challenge ? challenge.company : 'Industry Partner'} &bull;{' '}
                      Team: {team ? team.name : 'Student Team'}
                    </div>
                    <h3>{project.title}</h3>
                  </div>

                  <div className="workspace-stage-controls">
                    <label className="inline-select-label">
                      <span>Stage:</span>
                      <select
                        value={project.stage}
                        onChange={(e) =>
                          onUpdateStage(project.id, e.target.value)
                        }
                      >
                        {STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </label>
                    <span className="meta-chip">
                      {progressPct}% Complete ({doneMs}/{totalMs})
                    </span>
                  </div>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill score-high"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                <div className="workspace-columns">
                  {/* Milestones Column */}
                  <div className="subpanel">
                    <h4>Milestones ({doneMs}/{totalMs})</h4>
                    <ul className="milestone-list">
                      {project.milestones.map((ms) => (
                        <li key={ms.id} className="milestone-item">
                          <label className="milestone-check">
                            <input
                              type="checkbox"
                              checked={ms.completed}
                              onChange={() =>
                                onToggleMilestone(project.id, ms.id)
                              }
                            />
                            <span
                              className={
                                ms.completed ? 'milestone-done' : ''
                              }
                            >
                              {ms.title}
                            </span>
                          </label>
                          <span className="milestone-date">{ms.dueDate}</span>
                        </li>
                      ))}
                    </ul>

                    <form
                      className="inline-add-row"
                      onSubmit={(e) => handleAddMilestone(e, project.id)}
                    >
                      <input
                        type="text"
                        placeholder="New milestone..."
                        value={msDraft.title}
                        onChange={(e) =>
                          setMilestoneInputs({
                            ...milestoneInputs,
                            [project.id]: { ...msDraft, title: e.target.value },
                          })
                        }
                      />
                      <input
                        type="date"
                        value={msDraft.dueDate}
                        onChange={(e) =>
                          setMilestoneInputs({
                            ...milestoneInputs,
                            [project.id]: {
                              ...msDraft,
                              dueDate: e.target.value,
                            },
                          })
                        }
                      />
                      <button type="submit" className="btn-small">
                        + Add
                      </button>
                    </form>
                  </div>

                  {/* Prototype Submissions Column */}
                  <div className="subpanel">
                    <h4>Prototype Submissions ({project.submissions.length})</h4>
                    {project.submissions.length === 0 ? (
                      <p className="muted-text">
                        No prototype builds submitted yet.
                      </p>
                    ) : (
                      <ul className="mini-list">
                        {project.submissions.map((sub) => (
                          <li key={sub.id} className="mini-list-item">
                            <div className="mini-item-title">
                              <strong>{sub.version}</strong>
                              <span className="muted-text">
                                {sub.submittedAt}
                              </span>
                            </div>
                            <p className="mini-item-desc">{sub.summary}</p>
                            <a
                              href={sub.demoLink}
                              target="_blank"
                              rel="noreferrer"
                              className="demo-link"
                            >
                              View Prototype Demo &rarr;
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}

                    {activeRole === 'Student' ? (
                      <form
                        className="inline-subform"
                        onSubmit={(e) => handleSubmissionSubmit(e, project.id)}
                      >
                        <strong>Submit Prototype Build</strong>
                        <input
                          type="text"
                          required
                          placeholder="Version (e.g., v1.0 Bench Test)"
                          value={subDraft.version}
                          onChange={(e) =>
                            setSubmissionForms({
                              ...submissionForms,
                              [project.id]: {
                                ...subDraft,
                                version: e.target.value,
                              },
                            })
                          }
                        />
                        <input
                          type="url"
                          placeholder="Demo URL (optional)"
                          value={subDraft.demoLink}
                          onChange={(e) =>
                            setSubmissionForms({
                              ...submissionForms,
                              [project.id]: {
                                ...subDraft,
                                demoLink: e.target.value,
                              },
                            })
                          }
                        />
                        <textarea
                          rows="2"
                          required
                          placeholder="What changed in this prototype?"
                          value={subDraft.summary}
                          onChange={(e) =>
                            setSubmissionForms({
                              ...submissionForms,
                              [project.id]: {
                                ...subDraft,
                                summary: e.target.value,
                              },
                            })
                          }
                        />
                        <button type="submit" className="btn-primary">
                          Log Submission
                        </button>
                      </form>
                    ) : (
                      <div className="role-inline-note">
                        <span>Switch to Student role to log new prototype builds.</span>
                        <button
                          type="button"
                          className="btn-link"
                          onClick={() => onSwitchRole('Student')}
                        >
                          Switch
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Industry Feedback Section */}
                <div className="subpanel">
                  <h4>Industry Feedback ({project.feedback.length})</h4>
                  {project.feedback.length === 0 ? (
                    <p className="muted-text">No industry reviews yet.</p>
                  ) : (
                    <ul className="mini-list">
                      {project.feedback.map((fb) => (
                        <li key={fb.id} className="mini-list-item">
                          <div className="mini-item-title">
                            <strong>{fb.author}</strong>
                            <span className="rating-pill">
                              Rating: {fb.rating}/5
                            </span>
                          </div>
                          <p className="mini-item-desc">{fb.comment}</p>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeRole === 'Industry' ? (
                    <form
                      className="inline-subform"
                      onSubmit={(e) =>
                        handleFeedbackSubmit(e, project.id, defaultAuthor)
                      }
                    >
                      <strong>Post Industry Mentor Feedback</strong>
                      <div className="two-col-mini">
                        <input
                          type="text"
                          placeholder="Reviewer name"
                          value={fbDraft.author}
                          onChange={(e) =>
                            setFeedbackForms({
                              ...feedbackForms,
                              [project.id]: {
                                ...fbDraft,
                                author: e.target.value,
                              },
                            })
                          }
                        />
                        <select
                          value={fbDraft.rating}
                          onChange={(e) =>
                            setFeedbackForms({
                              ...feedbackForms,
                              [project.id]: {
                                ...fbDraft,
                                rating: Number(e.target.value),
                              },
                            })
                          }
                        >
                          <option value={5}>5 / 5 — Excellent</option>
                          <option value={4}>4 / 5 — Strong</option>
                          <option value={3}>3 / 5 — On Track</option>
                          <option value={2}>2 / 5 — Needs Revision</option>
                          <option value={1}>1 / 5 — Blocked</option>
                        </select>
                      </div>
                      <textarea
                        rows="2"
                        required
                        placeholder="Write actionable technical feedback for the student team..."
                        value={fbDraft.comment}
                        onChange={(e) =>
                          setFeedbackForms({
                            ...feedbackForms,
                            [project.id]: {
                              ...fbDraft,
                              comment: e.target.value,
                            },
                          })
                        }
                      />
                      <button type="submit" className="btn-primary">
                        Submit Feedback
                      </button>
                    </form>
                  ) : (
                    <div className="role-inline-note">
                      <span>Switch to Industry role to post mentor feedback.</span>
                      <button
                        type="button"
                        className="btn-link"
                        onClick={() => onSwitchRole('Industry')}
                      >
                        Switch
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
