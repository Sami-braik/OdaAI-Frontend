import { useEffect, useState } from 'react';
import type { Understanding } from '../api/types';
import { HouseMark, IconAlert, IconCheck, IconClose } from '../components/icons';
import { HelpBox, NumberField } from '../components/ui';
import { FlowTopBar } from './Wizard';

export function AnalyzingScreen({ stages, current, title }: { stages: string[]; current: number; title: string }) {
  return (
    <div className="screen">
      <div className="analyzing" role="status" aria-live="polite">
        <div className="spinner-house"><HouseMark size={96} /></div>
        <h3>{title}</h3>
        <p className="muted small">قد يستغرق ذلك بضع ثوانٍ</p>
        <ul className="stage-list">
          {stages.map((s, i) => (
            <li key={s} className={i < current ? 'done' : i === current ? 'now' : ''}>
              <span className="dot">{i < current && <IconCheck size={14} />}</span>
              {s}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Small helper to animate the stage list while a request is running. */
export function useStageTicker(count: number, active: boolean, everyMs = 900) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    setI(0);
    const t = setInterval(() => setI((v) => Math.min(v + 1, count - 1)), everyMs);
    return () => clearInterval(t);
  }, [active, count, everyMs]);
  return i;
}

export function ErrorScreen({ message, onRetry, onBack }: { message: string; onRetry: () => void; onBack: () => void }) {
  return (
    <div className="screen">
      <div className="error-box">
        <IconAlert size={48} color="#d93636" />
        <h3 style={{ marginTop: 12 }}>لم نتمكن من إكمال التحليل</h3>
        <p className="muted">{message}</p>
        <div className="row" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn-ghost" onClick={onBack}>تعديل المعلومات</button>
          <button type="button" className="btn btn-primary" onClick={onRetry}>حاول مرة أخرى</button>
        </div>
      </div>
    </div>
  );
}

export type Decisions = Record<string, 'confirmed' | 'rejected' | undefined>;

export function ConfirmScreen({
  understanding,
  decisions,
  setDecisions,
  answers,
  setAnswers,
  onBack,
  onSubmit,
}: {
  understanding: Understanding;
  decisions: Decisions;
  setDecisions: (d: Decisions) => void;
  answers: Record<string, string>;
  setAnswers: (a: Record<string, string>) => void;
  onBack: () => void;
  onSubmit: () => void;
}) {
  const [tried, setTried] = useState(false);
  const pendingLow = understanding.detectedItems.filter((i) => i.confidence === 'low' && !decisions[i.id]);
  const canSubmit = pendingLow.length === 0;

  return (
    <>
      <FlowTopBar title="هل فهمنا غرفتك صح؟" onBack={onBack} />
      <div className="screen">
        <div className="pad">
          <div className="card">
            <h3>ملخص ما فهمناه</h3>
            <p className="lead" style={{ margin: 0 }}>{understanding.summary}</p>
          </div>

          <h3 style={{ marginTop: 18 }}>ما لاحظناه في الصور</h3>
          <p className="small muted" style={{ marginTop: 0 }}>أكّد كل عنصر أو ارفضه. العناصر غير المؤكدة لن نعتمد عليها في الاقتراح.</p>
          <div className="card flat">
            {understanding.detectedItems.map((item) => {
              const d = decisions[item.id];
              return (
                <div className="detected" key={item.id}>
                  <div className="txt">
                    <strong>
                      {item.label}{' '}
                      {item.confidence === 'low' && <span className="tag tag-soft-yellow" style={{ fontSize: 11, padding: '2px 6px' }}>غير مؤكد</span>}
                    </strong>
                    <span>{item.note}</span>
                    {tried && item.confidence === 'low' && !d && <div className="error-text">أكّد هذا العنصر أو ارفضه</div>}
                  </div>
                  <div className="yn" role="group" aria-label={`تأكيد: ${item.label}`}>
                    <button type="button" className={`yes${d === 'confirmed' ? ' on' : ''}`} aria-pressed={d === 'confirmed'} aria-label="صحيح" onClick={() => setDecisions({ ...decisions, [item.id]: 'confirmed' })}>
                      <IconCheck size={18} />
                    </button>
                    <button type="button" className={`no${d === 'rejected' ? ' on' : ''}`} aria-pressed={d === 'rejected'} aria-label="غير صحيح" onClick={() => setDecisions({ ...decisions, [item.id]: 'rejected' })}>
                      <IconClose size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {understanding.questions.length > 0 && (
            <>
              <h3 style={{ marginTop: 18 }}>نحتاج منك معلومات إضافية</h3>
              <div className="card flat">
                {understanding.questions.map((q) =>
                  q.kind === 'number' ? (
                    <NumberField key={q.id} id={q.id} label={q.text} unit={q.unit} value={answers[q.id] ?? ''} onChange={(v) => setAnswers({ ...answers, [q.id]: v })} hint="إذا تركتها فارغة سنستخدم قياسًا تقريبيًا ونوضح ذلك في النتيجة" />
                  ) : q.kind === 'choice' ? (
                    <div className="field" key={q.id}>
                      <div className="label">{q.text}</div>
                      <div className="chips">
                        {q.options?.map((o) => (
                          <button key={o} type="button" className={`chip${answers[q.id] === o ? ' on' : ''}`} aria-pressed={answers[q.id] === o} onClick={() => setAnswers({ ...answers, [q.id]: o })}>
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="field" key={q.id}>
                      <label htmlFor={q.id}>{q.text}</label>
                      <input id={q.id} className="input" value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                    </div>
                  ),
                )}
              </div>
            </>
          )}

          <HelpBox>لن نعتمد على أي قياس غير مؤكد كأنه دقيق. سنوضح في النتيجة كل شيء تقريبي.</HelpBox>
        </div>
      </div>
      <div className="action-bar">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setTried(true);
            if (canSubmit) onSubmit();
          }}
        >
          تأكيد وعرض الاقتراح
        </button>
      </div>
    </>
  );
}
