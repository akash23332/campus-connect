import { lazy, Suspense, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getModelInfo, predictPlacement } from '../api';
import useDebounce from '../hooks/useDebounce';
import AnimatedNumber from '../components/AnimatedNumber';

const PlacementOrb = lazy(() => import('../three/PlacementOrb'));

const INITIAL_FORM = {
  cgpa: 8.2,
  internships: 2,
  projects: 4,
  coding_score: 75,
};

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString();
}

export default function Predict() {
  const [form, setForm] = useState(INITIAL_FORM);
  const debouncedForm = useDebounce(form, 250);

  const [prediction, setPrediction] = useState(null);
  const [predError, setPredError] = useState('');
  const [predLoading, setPredLoading] = useState(true);
  const [slow, setSlow] = useState(false);

  const [retryTick, setRetryTick] = useState(0);

  const [modelInfo, setModelInfo] = useState(null);
  const [infoError, setInfoError] = useState('');

  useEffect(() => {
    let active = true;
    getModelInfo()
      .then((info) => {
        if (active) {
          setModelInfo(info);
          setInfoError('');
        }
      })
      .catch((err) => {
        if (active) setInfoError(err.message || 'Could not load model details.');
      });
    return () => {
      active = false;
    };
  }, [retryTick]);

  useEffect(() => {
    let active = true;
    const slowTimer = setTimeout(() => {
      if (active) setSlow(true);
    }, 4000);

    predictPlacement({
      cgpa: Number(debouncedForm.cgpa),
      internships: Number(debouncedForm.internships),
      projects: Number(debouncedForm.projects),
      coding_score: Number(debouncedForm.coding_score),
    })
      .then((res) => {
        if (!active) return;
        setPrediction(res);
        setPredError('');
      })
      .catch((err) => {
        if (active) setPredError(err.message || 'Prediction failed.');
      })
      .finally(() => {
        clearTimeout(slowTimer);
        if (active) {
          setSlow(false);
          setPredLoading(false);
        }
      });

    return () => {
      active = false;
      clearTimeout(slowTimer);
    };
  }, [debouncedForm, retryTick]);

  function updateField(name, value) {
    setPredLoading(true);
    setForm((prev) => ({ ...prev, [name]: Number(value) }));
  }

  function handleRetry() {
    setPredLoading(true);
    setPredError('');
    setRetryTick((t) => t + 1);
  }

  const probability = prediction ? prediction.placed_probability : 0.5;
  const percent = prediction ? Math.round(prediction.placed_probability * 100) : 0;

  return (
    <main className="container">
      <div className="split-page">
        {/* Left: Placement Orb */}
        <section className="orb-stage">
          <div className="orb-canvas-wrap">
            <Suspense fallback={<div className="css-orb-fallback" aria-hidden="true" />}>
              <PlacementOrb probability={probability} />
            </Suspense>

            <div className="orb-readout" aria-live="polite">
              <span className="orb-percent">
                {prediction ? <AnimatedNumber value={percent} suffix="%" /> : '—'}
              </span>
              <span
                className="cat-badge"
                style={{
                  margin: '0 auto',
                  '--accent-color':
                    prediction?.label === 'likely' ? 'var(--gold)' : 'var(--cat-tech)',
                  '--accent-ink':
                    prediction?.label === 'likely' ? 'var(--glow)' : 'var(--cat-tech)',
                }}
              >
                <span className="cat-dot" aria-hidden="true" />
                {predLoading && !prediction
                  ? 'Calculating…'
                  : prediction
                  ? `${prediction.label} · ${prediction.model_version}`
                  : 'Waiting for ML service'}
              </span>
            </div>
          </div>

          <p className="muted" style={{ fontSize: '0.82rem', maxWidth: '34ch', marginTop: 12 }}>
            Demo only. This is not a guarantee of placement.
          </p>
        </section>

        {/* Right: Sliders & Model Info */}
        <section style={{ display: 'grid', gap: 22 }}>
          <div>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>How ready are you?</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              Move the sliders. The orb turns from cool blue to glowing gold as your chances improve.
            </p>
          </div>

          <div className="glass-surface form-card" style={{ maxWidth: '100%' }}>
            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="slider-cgpa">CGPA (0 to 10)</label>
                <span className="slider-val">{form.cgpa.toFixed(1)}</span>
              </div>
              <input
                id="slider-cgpa"
                type="range"
                min="0"
                max="10"
                step="0.1"
                className="gold-range"
                value={form.cgpa}
                onChange={(e) => updateField('cgpa', e.target.value)}
              />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="slider-internships">Internships</label>
                <span className="slider-val">{form.internships}</span>
              </div>
              <input
                id="slider-internships"
                type="range"
                min="0"
                max="10"
                step="1"
                className="gold-range"
                value={form.internships}
                onChange={(e) => updateField('internships', e.target.value)}
              />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="slider-projects">Projects</label>
                <span className="slider-val">{form.projects}</span>
              </div>
              <input
                id="slider-projects"
                type="range"
                min="0"
                max="20"
                step="1"
                className="gold-range"
                value={form.projects}
                onChange={(e) => updateField('projects', e.target.value)}
              />
            </div>

            <div className="slider-group">
              <div className="slider-head">
                <label htmlFor="slider-coding">Coding score (0 to 100)</label>
                <span className="slider-val">{form.coding_score}</span>
              </div>
              <input
                id="slider-coding"
                type="range"
                min="0"
                max="100"
                step="1"
                className="gold-range"
                value={form.coding_score}
                onChange={(e) => updateField('coding_score', e.target.value)}
              />
            </div>

            {predLoading && slow && (
              <p className="muted" role="status" style={{ fontSize: '0.88rem' }}>
                Waking up the server (free hosting sleeps when idle). This can take up to a minute...
              </p>
            )}

            {predError && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  fontSize: '0.88rem',
                }}
              >
                <span>{predError}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleRetry}>
                  <RefreshCw size={14} aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}
          </div>

          <div className="glass-surface" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h2 style={{ fontSize: '1.2rem' }}>Model info</h2>
              {modelInfo?.version && (
                <span className="role-badge">{modelInfo.version}</span>
              )}
            </div>

            {modelInfo ? (
              <div className="model-info-grid">
                <div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>Algorithm</span>
                  <div style={{ fontWeight: 500 }}>{modelInfo.algorithm}</div>
                </div>
                <div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>Training rows</span>
                  <div style={{ fontWeight: 500 }}>{modelInfo.n_train}</div>
                </div>
                <div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>Accuracy / ROC-AUC</span>
                  <div style={{ fontWeight: 500 }}>
                    {modelInfo.metrics
                      ? `${Math.round(modelInfo.metrics.accuracy * 100)}% / ${modelInfo.metrics.roc_auc}`
                      : '—'}
                  </div>
                </div>
                <div>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>Trained on</span>
                  <div style={{ fontWeight: 500 }}>{formatDate(modelInfo.trained_at)}</div>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <span className="muted" style={{ fontSize: '0.78rem' }}>Features</span>
                  <div style={{ fontSize: '0.88rem' }}>
                    {Array.isArray(modelInfo.features) ? modelInfo.features.join(', ') : '—'}
                  </div>
                </div>
              </div>
            ) : (
              <p className="muted" style={{ marginTop: 8, fontSize: '0.88rem' }}>
                {infoError || 'Loading model metadata…'}
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
