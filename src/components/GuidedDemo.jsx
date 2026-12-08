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
              <span className="kpi-label">ProtoBridge Guided Demo Mode</span>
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
          ProtoBridge connects industry technical challenges with student engineering teams and shared college laboratory hardware. Start the automated walkthrough below to watch the complete collaboration lifecycle across all seven modules—using real matching calculations and isolated demonstration data.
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
              onChange={(e) => onChangeDuration(Number(e.target.value))}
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
            Estimated Duration: ~{totalSeconds} seconds ({GUIDED_DEMO_STEPS.length} stages)
          </span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3 className="panel-title">Seven Workflow Stages in This Walkthrough</h3>
          <span className="muted-text">
            Your normal localStorage workspace remains untouched during the demo
          </span>
        </div>
        <div className="demo-stage-grid">
          {GUIDED_DEMO_STEPS.map((step) => (
            <div key={step.id} className="demo-stage-card">
              <div className="roster-item-top">
                <span className="kpi-label">Step {step.number}</span>
                <span className="tech-tag">{step.targetRole} View</span>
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
  const pct = isCompleted
    ? 100
    : Math.min(100, Math.round((stepElapsedMs / stepDurationMs) * 100));

  return (
    <div className="demo-presenter-bar" role="region" aria-label="Guided demo controls">
      <div className="demo-presenter-top">
        <div className="demo-presenter-info">
          <div className="row-actions" style={{ marginBottom: '4px' }}>
            <span className="status-label status-in-progress">
              {isCompleted
                ? 'Guided Demo Complete'
                : isPaused
                ? `Paused — Step ${currentStep.number} of ${GUIDED_DEMO_STEPS.length}`
                : `Auto-Playing — Step ${currentStep.number} of ${GUIDED_DEMO_STEPS.length}`}
            </span>
            <span className="tech-tag teal">
              {currentStep.targetRole} Role Active
            </span>
            <span className="demo-live-status">
              {liveActionNote || currentStep.actionStatus}
            </span>
          </div>

          <h2 className="demo-step-heading">
            Step {currentStep.number}: {currentStep.title}
          </h2>
          <p className="demo-step-explanation">{currentStep.explanation}</p>
        </div>

        <div className="demo-controls-cluster">
          <div className="row-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onPrevStep}
              disabled={currentStepIndex === 0}
            >
              Previous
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
              className="btn btn-secondary btn-sm"
              onClick={onNextStep}
              disabled={currentStepIndex === GUIDED_DEMO_STEPS.length - 1}
            >
              Next
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onSkipToEnd}
              disabled={currentStepIndex === GUIDED_DEMO_STEPS.length - 1}
              title="Skip straight to the final Impact Dashboard step"
            >
              Skip
            </button>

            <button
              type="button"
              className="btn btn-teal btn-sm"
              onClick={onRestart}
            >
              Restart
            </button>

            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={onExit}
            >
              Exit Guided Demo
            </button>
          </div>

          <div className="row-actions" style={{ justifyContent: 'flex-end' }}>
            <label className="row-actions" style={{ fontSize: '12px' }}>
              <span className="muted-text">Pace:</span>
              <select
                value={stepDurationMs}
                onChange={(e) => onChangeDuration(Number(e.target.value))}
                style={{ width: 'auto', padding: '3px 8px', fontSize: '12px' }}
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.ms} value={opt.ms}>
                    {opt.ms / 1000}s / step
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Step Timer Progress Track */}
      <div className="chart-track" style={{ height: '5px', marginTop: '10px' }}>
        <div
          className="chart-fill-forest"
          style={{ width: `${pct}%`, transition: 'width 0.1s linear' }}
        />
      </div>

      {/* 7-Stage Progress Timeline */}
      <div className="demo-timeline-row" role="tablist" aria-label="Guided demo stages">
        {GUIDED_DEMO_STEPS.map((step, idx) => {
          const statusClass =
            idx < currentStepIndex || isCompleted
              ? 'done'
              : idx === currentStepIndex
              ? 'current'
              : '';
          return (
            <button
              key={step.id}
              type="button"
              className={`demo-timeline-pill ${statusClass}`}
              onClick={() => onSelectStep(idx)}
            >
              <span className="mono-num">{step.number}.</span>
              <span>{step.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

