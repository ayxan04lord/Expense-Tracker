import { useState } from 'react';
import { useApp } from '../context/AppContext';

const STEPS = [
  {
    icon: '💰',
    title: 'Xərc İzləyicinə Xoş Gəldiniz!',
    desc: 'Gəlir və xərclərinizi asanlıqla izləyin, büdcənizi idarə edin.',
    highlight: null,
  },
  {
    icon: '➕',
    title: 'Əməliyyat Əlavə Edin',
    desc: '"Əməliyyat Əlavə Et" düyməsi ilə gəlir və xərclər qeyd edin. Kateqoriya, tarix və qeyd əlavə edə bilərsiniz.',
    highlight: null,
  },
  {
    icon: '📊',
    title: 'Statistika və Qrafiklər',
    desc: 'Statistika tabında kateqoriyalara görə xərclər, aylıq gəlir/xərc müqayisəsi və trend qrafikləri görəcəksiniz.',
    highlight: null,
  },
  {
    icon: '🎯',
    title: 'Büdcə Limitləri və Hədəflər',
    desc: 'Hər kateqoriya üçün büdcə limiti təyin edin. Qənaət hədəflərini izləyin.',
    highlight: null,
  },
  {
    icon: '🚀',
    title: 'Başlamağa Hazırsınız!',
    desc: 'Demo məlumatlarla başlayın və ya öz əməliyyatlarınızı əlavə edin.',
    highlight: null,
  },
];

const Onboarding = () => {
  const { completeOnboarding, loadDemoData } = useApp();
  const [step, setStep] = useState(0);

  const isLast = step === STEPS.length - 1;
  const current = STEPS[step];

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-card">
        <div className="onboarding-progress">
          {STEPS.map((_, i) => (
            <div key={i} className={`onboarding-dot ${i <= step ? 'active' : ''}`} />
          ))}
        </div>

        <div className="onboarding-icon">{current.icon}</div>
        <h2 className="onboarding-title">{current.title}</h2>
        <p className="onboarding-desc">{current.desc}</p>

        <div className="onboarding-actions">
          {isLast ? (
            <>
              <button className="btn btn-primary" onClick={loadDemoData}>
                📊 Demo Məlumatlarla Başla
              </button>
              <button className="btn btn-ghost" onClick={completeOnboarding}>
                Boş Başla
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>
                Davam Et →
              </button>
              <button className="btn btn-ghost" onClick={completeOnboarding}>
                Atla
              </button>
            </>
          )}
        </div>

        {step > 0 && (
          <button className="onboarding-back" onClick={() => setStep((s) => s - 1)}>
            ← Geri
          </button>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
