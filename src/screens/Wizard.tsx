import { useEffect, useRef, useState } from 'react';
import { IconBack } from '../components/icons';
import { type Draft, STEPS, validateStep } from '../state';
import { FurnitureStep, GoalStep, PhotosStep, PreferencesStep, ReviewStep, RoomStep, type StepProps } from '../wizard/steps';

const STEP_COMPONENTS: ((p: StepProps) => JSX.Element)[] = [PhotosStep, RoomStep, FurnitureStep, GoalStep, PreferencesStep, ReviewStep];

export function FlowTopBar({ title, onBack, step }: { title: string; onBack: () => void; step?: number }) {
  return (
    <header className="topbar">
      <div className="topbar-row">
        <button type="button" className="icon-btn" onClick={onBack} aria-label="رجوع">
          <IconBack size={20} />
        </button>
        <h1>{title}</h1>
      </div>
      {step != null && (
        <>
          <div className="steps" aria-hidden>
            {STEPS.map((s, i) => <span key={s} className={i <= step ? 'on' : ''} />)}
          </div>
          <div className="step-caption">
            الخطوة {step + 1} من {STEPS.length}: {STEPS[step]}
          </div>
        </>
      )}
    </header>
  );
}

export function WizardScreen({
  draft,
  update,
  step,
  setStep,
  onExit,
  onSubmit,
}: {
  draft: Draft;
  update: (fn: (d: Draft) => Draft) => void;
  step: number;
  setStep: (n: number) => void;
  onExit: () => void;
  onSubmit: () => void;
}) {
  const [attempted, setAttempted] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const errors = attempted[step] ? validateStep(step, draft) : {};
  const Step = STEP_COMPONENTS[step];
  const last = step === STEPS.length - 1;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [step]);

  const next = () => {
    const e = validateStep(step, draft);
    if (Object.keys(e).length) {
      setAttempted((a) => ({ ...a, [step]: true }));
      requestAnimationFrame(() => scrollRef.current?.querySelector('.error-text')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    if (last) onSubmit();
    else setStep(step + 1);
  };

  // jumping from the review screen to an earlier step must still pass validation on the way back
  const goTo = (n: number) => setStep(n);

  return (
    <>
      <FlowTopBar title="مساعد ترتيب الغرفة" step={step} onBack={() => (step === 0 ? onExit() : setStep(step - 1))} />
      <div className="screen" ref={scrollRef}>
        <Step draft={draft} update={update} errors={errors} goTo={goTo} />
      </div>
      <div className="action-bar">
        {step > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
            السابق
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={next}>
          {last ? 'أرسل للتحليل' : 'التالي'}
        </button>
      </div>
    </>
  );
}
