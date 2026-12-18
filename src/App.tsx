import { useCallback, useEffect, useRef, useState } from 'react';
import { confirmAnalysis, createAnalysis, isMock, uploadPhotos } from './api/client';
import type { CatalogProduct, RoomResult, Understanding } from './api/types';
import { useCatalog } from './catalog/useCatalog';
import { IconHome, IconSparkle } from './components/icons';
import { AnalyzingScreen, ConfirmScreen, type Decisions, ErrorScreen, useStageTicker } from './screens/Analysis';
import { HomeScreen, IntroScreen } from './screens/Entry';
import { ProductDetailsScreen } from './screens/ProductDetails';
import { ResultScreen } from './screens/Result';
import { WizardScreen } from './screens/Wizard';
import { type Draft, emptyDraft, toRequest } from './state';

/** True once the user has entered anything in the assistant, so we can warn before discarding it. */
const hasDraftData = (d: Draft) =>
  d.photos.length > 0 || d.furniture.length > 0 || d.room.lengthCm !== '' || d.room.widthCm !== '' || d.room.openings.length > 0 || d.goal !== null;

import { makeSampleDraft } from './sample';

type Screen = 'home' | 'product' | 'intro' | 'wizard' | 'analyzing' | 'confirm' | 'building' | 'result' | 'error';

const STAGES_1 = ['رفع الصور', 'قراءة القياسات والأثاث', 'فهم ما يظهر في الصور'];
const STAGES_2 = ['تطبيق تأكيداتك', 'فحص الأبعاد والممرات', 'اختيار منتجات تناسب المساحة', 'تجهيز المخطط'];

/** Only the destinations that exist in this MVP: the product catalog and the Room Assistant. */
function BottomNav({ current, onHome, onAssistant }: { current: 'home' | 'assistant'; onHome: () => void; onAssistant: () => void }) {
  const items = [
    { key: 'home', label: 'المنتجات', icon: <IconHome size={26} />, onClick: onHome },
    { key: 'assistant', label: 'مساعد الغرفة', icon: <IconSparkle size={26} />, onClick: onAssistant },
  ] as const;
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {items.map((i) => (
        <button key={i.key} type="button" className={current === i.key ? 'active' : ''} aria-current={current === i.key ? 'page' : undefined} onClick={i.onClick}>
          {i.icon}
          {i.label}
        </button>
      ))}
    </nav>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [step, setStep] = useState(0);
  const [understanding, setUnderstanding] = useState<Understanding | null>(null);
  const [decisions, setDecisions] = useState<Decisions>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<RoomResult | null>(null);
  const [error, setError] = useState<{ message: string; retry: () => void } | null>(null);
  const [cart, setCart] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const catalog = useCatalog();
  const [openProduct, setOpenProduct] = useState<CatalogProduct | null>(null);
  const catalogScroll = useRef(0);

  const stage1 = useStageTicker(STAGES_1.length, screen === 'analyzing', 700);
  const stage2 = useStageTicker(STAGES_2.length, screen === 'building', 600);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback((fn: (d: Draft) => Draft) => setDraft(fn), []);

  // warn before a reload / closing the tab / leaving the site would lose what was entered
  const dirty = hasDraftData(draft);
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // the assistant tab returns to the latest result if there is one, otherwise to the introduction
  const openAssistant = () => setScreen(result ? 'result' : 'intro');
  const goHome = () => setScreen('home');

  const analyze = async () => {
    setScreen('analyzing');
    try {
      const photoIds = await uploadPhotos(draft.photos.map((p) => p.file));
      const u = await createAnalysis(toRequest(draft, photoIds));
      setUnderstanding(u);
      // high-confidence items start confirmed; low-confidence ones need an explicit answer
      setDecisions(Object.fromEntries(u.detectedItems.filter((i) => i.confidence === 'high').map((i) => [i.id, 'confirmed' as const])));
      setAnswers({});
      setScreen('confirm');
    } catch (e) {
      setError({ message: (e as Error).message, retry: analyze });
      setScreen('error');
    }
  };

  const build = async () => {
    if (!understanding) return;
    setScreen('building');
    try {
      const r = await confirmAnalysis(understanding.analysisId, {
        confirmations: Object.entries(decisions)
          .filter(([, v]) => v)
          .map(([itemId, status]) => ({ itemId, status: status! })),
        answers: Object.entries(answers)
          .filter(([, v]) => v.trim() !== '')
          .map(([questionId, value]) => ({ questionId, value })),
      });
      setResult(r);
      setScreen('result');
    } catch (e) {
      setError({ message: (e as Error).message, retry: build });
      setScreen('error');
    }
  };

  const restart = () => {
    if (!window.confirm('سيتم حذف كل المعلومات والصور التي أدخلتها. هل تريد البدء من جديد؟')) return;
    draft.photos.forEach((p) => URL.revokeObjectURL(p.url));
    setDraft(emptyDraft());
    setStep(0);
    setUnderstanding(null);
    setResult(null);
    setScreen('intro');
  };

  return (
    <div className="phone">
      {screen === 'home' && (
        <>
          <HomeScreen
            catalog={catalog}
            scrollMemory={catalogScroll}
            onStart={openAssistant}
            onOpenProduct={(p) => {
              setOpenProduct(p);
              setScreen('product');
            }}
          />
          <BottomNav current="home" onHome={goHome} onAssistant={openAssistant} />
        </>
      )}

      {screen === 'product' && openProduct && (
        <>
          <ProductDetailsScreen
            productId={openProduct.id}
            fallbackTitle={openProduct.name}
            categories={catalog.categories.status === 'ready' ? catalog.categories.data : []}
            onBack={goHome}
            onStartAssistant={openAssistant}
          />
          <BottomNav current="home" onHome={goHome} onAssistant={openAssistant} />
        </>
      )}

      {screen === 'intro' && (
        <>
          <IntroScreen onBack={goHome} onStart={() => { setStep(0); setScreen('wizard'); }} />
          <BottomNav current="assistant" onHome={goHome} onAssistant={openAssistant} />
          {isMock && (
            <button
              type="button"
              className="link blue"
              style={{ position: 'absolute', top: 'calc(30px + env(safe-area-inset-top))', insetInlineEnd: 16, minHeight: 32, color: '#fff', fontSize: 13, textDecoration: 'underline' }}
              onClick={async () => {
                if (dirty && !window.confirm('سيتم استبدال المعلومات التي أدخلتها ببيانات تجريبية. هل تريد المتابعة؟')) return;
                setDraft(await makeSampleDraft());
                setStep(5);
                setScreen('wizard');
              }}
            >
              تعبئة ببيانات تجريبية
            </button>
          )}
        </>
      )}

      {screen === 'wizard' && (
        <WizardScreen draft={draft} update={update} step={step} setStep={setStep} onExit={() => setScreen('intro')} onSubmit={analyze} />
      )}

      {screen === 'analyzing' && <AnalyzingScreen title="نحلل غرفتك" stages={STAGES_1} current={stage1} />}
      {screen === 'building' && <AnalyzingScreen title="نجهّز الاقتراح" stages={STAGES_2} current={stage2} />}

      {screen === 'confirm' && understanding && (
        <ConfirmScreen
          understanding={understanding}
          decisions={decisions}
          setDecisions={setDecisions}
          answers={answers}
          setAnswers={setAnswers}
          onBack={() => { setStep(5); setScreen('wizard'); }}
          onSubmit={build}
        />
      )}

      {screen === 'result' && result && (
        <ResultScreen
          result={result}
          cart={cart}
          addToCart={(ids) => {
            setCart((c) => Array.from(new Set([...c, ...ids])));
            setToast(ids.length > 1 ? `تمت إضافة ${ids.length} منتجات للسلة` : 'تمت الإضافة للسلة');
          }}
          onEdit={() => { setStep(5); setScreen('wizard'); }}
          onRestart={restart}
        />
      )}
      {screen === 'result' && result && <BottomNav current="assistant" onHome={goHome} onAssistant={openAssistant} />}

      {screen === 'error' && error && (
        <ErrorScreen message={error.message} onRetry={error.retry} onBack={() => { setStep(5); setScreen('wizard'); }} />
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
