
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
    <section className="module-section">
      <div className="panel demo-landing-hero">
        <div className="demo-landing-top">
          <div className="demo-brand-row">
            <div className="brand-monogram">PB</div>
            <div>
              <span className="kpi-label">
                ProtoBridge Guided Demo Mode
              </span>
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
            Return to Normal App
          </button>
        </div>

        <p className="demo-landing-desc">
          ProtoBridge connects industry technical challenges with student
          engineering teams and shared college laboratory hardware. Start
          the automated walkthrough below to watch the complete
          collaboration lifecycle across all seven modules—using real
          matching calculations and isolated demonstration data.
        </p>

        <div className="demo-landing-controls">
          <button
            type="button"
            className="btn btn-primary demo-start-btn"
            onClick={onStartDemo}
          >
            Start Guided Demo
          </button>

          <label className="row-actions">
            <span className="kpi-label">Pace:</span>
            <select
              value={stepDurationMs}
              onChange={(e) =>
                onChangeDuration(Number(e.target.value))
              }
              style={{ width: 'auto' }}
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.ms} value={opt.ms}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <span className="tech-tag teal mono-num">
            Estimated Duration: ~{totalSeconds} seconds (
            {GUIDED_DEMO_STEPS.length} stages)
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">
            Seven Workflow Stages in This Walkthrough
          </h3>
          <span className="muted-text">
            Your normal localStorage workspace remains untouched during
            the demo
          </span>
        </div>

        <div className="demo-stage-grid">
          {GUIDED_DEMO_STEPS.map((step) => (
            <div key={step.id} className="demo-stage-card">
              <div className="roster-item-top">
                <span className="kpi-label">
                  Step {step.number}
                </span>
                <span className="tech-tag">
                  {step.targetRole} View
                </span>
              </div>

              <h4>{step.title}</h4>
              <p className="muted-text">{step.explanation}</p>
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

  if (!currentStep) return null;

  const pct = isCompleted
    ? 100
    : Math.min(
        100,
        Math.round((stepElapsedMs / stepDurationMs) * 100)
      );

  return (
    <section
      className="demo-console"
      role="region"
      aria-label="Guided demo controls"
    >
      {/* Header */}
      <div className="demo-console-header">
        <div className="demo-console-heading">
          <div className="demo-console-eyebrow">
            <span className="demo-console-dot" />
            PROTOBRIDGE / GUIDED WALKTHROUGH
          </div>

          <div className="demo-console-title-row">
            <div>
              <div className="demo-console-stage-number">
                STAGE {String(currentStep.number).padStart(2, '0')}
                <span>/ 07</span>
              </div>

              <h2 className="demo-console-title">
                {currentStep.title}
              </h2>
            </div>

            <span
              className={`demo-console-status ${
                isCompleted
                  ? 'completed'
                  : isPaused
                  ? 'paused'
                  : 'playing'
              }`}
            >
              {isCompleted
                ? 'COMPLETED'
                : isPaused
                ? 'PAUSED'
                : 'LIVE DEMO'}
            </span>
          </div>

          <p className="demo-console-description">
            {currentStep.explanation}
          </p>
        </div>

        <div className="demo-console-meta">
          <div className="demo-meta-item">
            <span>ACTIVE ROLE</span>
            <strong>{currentStep.targetRole}</strong>
          </div>

          <div className="demo-meta-item">
            <span>STAGE ACTIVITY</span>
            <strong>
              {liveActionNote || currentStep.actionStatus}
            </strong>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="demo-console-toolbar">
        <div className="demo-console-navigation">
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
              {isPaused ? '▶ Resume' : 'Ⅱ Pause'}
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onNextStep}
            disabled={
              currentStepIndex === GUIDED_DEMO_STEPS.length - 1
            }
          >
            Next →
          </button>
        </div>

        <div className="demo-console-utilities">
          <label className="demo-console-pace">
            <span>PACE</span>
            <select
              value={stepDurationMs}
              onChange={(e) =>
                onChangeDuration(Number(e.target.value))
              }
            >
              {DURATION_OPTIONS.map((opt) => (
                <option key={opt.ms} value={opt.ms}>
                  {opt.ms / 1000}s / step
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onRestart}
          >
            ↻ Restart
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onSkipToEnd}
            disabled={
              currentStepIndex === GUIDED_DEMO_STEPS.length - 1
            }
          >
            Skip to end
          </button>

          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={onExit}
          >
            Exit
          </button>
        </div>
      </div>

      {/* Overall Stage Progress */}
      <div className="demo-console-progress">
        <div className="demo-console-progress-label">
          <span>WORKFLOW PROGRESS</span>
          <strong>
            {String(currentStep.number).padStart(2, '0')} / 07
          </strong>
        </div>

        <div className="demo-console-progress-track">
          <div
            className="demo-console-progress-fill"
            style={{
              width: `${
                isCompleted
                  ? 100
                  : ((currentStepIndex + pct / 100) /
                      GUIDED_DEMO_STEPS.length) *
                    100
              }%`,
            }}
          />
        </div>
      </div>

      {/* Stage Navigation */}
      <div
        className="demo-console-timeline"
        role="tablist"
        aria-label="Guided demo stages"
      >
        {GUIDED_DEMO_STEPS.map((step, idx) => {
          const isDone =
            idx < currentStepIndex || isCompleted;
          const isCurrent = idx === currentStepIndex;

          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              className={`demo-console-stage ${
                isDone ? 'done' : ''
              } ${isCurrent ? 'current' : ''}`}
              onClick={() => onSelectStep(idx)}
            >
              <span className="demo-console-stage-index">
                {isDone
                  ? '✓'
                  : String(step.number).padStart(2, '0')}
              </span>

              <span className="demo-console-stage-label">
                {step.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
