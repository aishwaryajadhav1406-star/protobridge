
import { GUIDED_DEMO_STEPS } from '../data/guidedDemoConfig';

const DURATION_OPTIONS = [
  { label: '5s / step (~35s)', ms: 5000 },
  { label: '8s / step (~56s)', ms: 8000 },
  { label: '12s / step (~84s)', ms: 12000 },
];

export function GuidedDemoLanding({
  stepDurationMs,
  onChangeDuration,
  onStartDemo,
  onExitToApp,
}) {
  const totalSeconds = Math.round(
    (GUIDED_DEMO_STEPS.length * stepDurationMs) / 1000
  );

  return (
    <section className="module-section demo-module">

      {/* Introduction */}
      <div className="panel demo-landing-hero">
        <div className="demo-landing-top">
          <div className="demo-brand-row">
            <div className="brand-monogram">PB</div>
            <div>
              <span className="kpi-label">PROTOBRIDGE / PRODUCT WALKTHROUGH</span>
              <h2 className="demo-landing-title">
                From Industry Problem to Working Prototype
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onExitToApp}
          >
            Return to App
          </button>
        </div>

        <p className="demo-landing-desc">
          Explore how ProtoBridge connects industry challenges,
          engineering students and college resources to turn ideas
          into working prototypes through one connected workflow.
        </p>

        <div className="demo-landing-controls">
          <button
            type="button"
            className="btn btn-primary demo-start-btn"
            onClick={onStartDemo}
          >
            Start Guided Demo →
          </button>

          <label className="demo-pace-control">
            Playback pace
            <select
              value={stepDurationMs}
              onChange={(e) =>
                onChangeDuration(Number(e.target.value))
              }
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.ms} value={opt.ms}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <span className="muted-text demo-duration">
            Approximately {totalSeconds} seconds · 7 stages
          </span>
        </div>
      </div>

      {/* Workflow Overview */}
      <div className="panel demo-overview-panel">
        <div className="panel-header">
          <div>
            <span className="kpi-label">THE COMPLETE WORKFLOW</span>
            <h3 className="panel-title">
              Seven stages. One connected ecosystem.
            </h3>
          </div>
          <span className="muted-text">
            Isolated demonstration data
          </span>
        </div>

        <div className="demo-stage-grid">
          {GUIDED_DEMO_STEPS.map((step) => (
            <div key={step.id} className="demo-stage-card">
              <div className="demo-card-top">
                <span className="demo-card-number">
                  {String(step.number).padStart(2, '0')}
                </span>
                <span className="tech-tag">
                  {step.targetRole}
                </span>
              </div>

              <h4>{step.title}</h4>

              <p className="muted-text">
                {step.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GuidedDemoBar({
  currentStepIndex,
  stepElapsedMs,
  stepDurationMs,
  isPaused,
  isCompleted,
  liveActionNote,
  onTogglePause,
  onPrevStep,
  onNextStep,
  onSkipToEnd,
  onRestart,
  onExit,
  onSelectStep,
  onChangeDuration,
}) {
  const currentStep = GUIDED_DEMO_STEPS[currentStepIndex];
  const total = GUIDED_DEMO_STEPS.length;

  const pct = isCompleted
    ? 100
    : Math.min(
        100,
        Math.round((stepElapsedMs / stepDurationMs) * 100)
      );

  return (
    <section
      className="demo-presenter-bar"
      role="region"
      aria-label="Guided demo presentation"
    >

      {/* Current Stage */}
      <div className="demo-presenter-top">
        <div className="demo-presenter-info">

          <div className="demo-eyebrow">
            <span className="demo-live-dot" />
            PROTOBRIDGE PRESENTATION

            <span className="demo-stage-count">
              STAGE {currentStep.number} / {total}
            </span>
          </div>

          <h2 className="demo-step-heading">
            {currentStep.title}
          </h2>

          <p className="demo-step-explanation">
            {currentStep.explanation}
          </p>

          <div className="demo-current-context">
            <span className="tech-tag">
              {currentStep.targetRole} View
            </span>

            <span className="muted-text">
              {liveActionNote || currentStep.actionStatus}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="demo-controls-cluster">

          <div className="demo-primary-controls">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onPrevStep}
              disabled={currentStepIndex === 0}
            >
              ← Previous
            </button>

            {!isCompleted && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onTogglePause}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={onNextStep}
              disabled={currentStepIndex === total - 1}
            >
              Next →
            </button>
          </div>

          <div className="demo-secondary-controls">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onRestart}
            >
              Restart
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSkipToEnd}
              disabled={currentStepIndex === total - 1}
            >
              Skip to end
            </button>

            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={onExit}
            >
              Exit Demo
            </button>
          </div>

          <label className="demo-pace-control">
            Playback speed
            <select
              value={stepDurationMs}
              onChange={(e) =>
                onChangeDuration(Number(e.target.value))
              }
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.ms} value={opt.ms}>
                  {opt.ms / 1000} seconds per stage
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Progress */}
      <div className="demo-progress-heading">
        <span>WORKFLOW PROGRESS</span>
        <span>{pct}%</span>
      </div>

      <div
        className="demo-progress-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="demo-progress-fill"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Stage Navigation */}
      <div
        className="demo-timeline-row"
        role="tablist"
        aria-label="Guided demo stages"
      >
        {GUIDED_DEMO_STEPS.map((step, idx) => {
          const done = idx < currentStepIndex || isCompleted;
          const active = idx === currentStepIndex;

          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`demo-timeline-pill ${
                done ? 'done' : ''
              } ${active ? 'current' : ''}`}
              onClick={() => onSelectStep(idx)}
            >
              <span className="demo-timeline-number">
                {done ? '✓' : step.number}
              </span>

              <span>{step.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
