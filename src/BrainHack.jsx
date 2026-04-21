import React, { useState, useEffect, useRef } from 'react';
import {
  Mountain, Brain, Sparkles, Trophy, Droplet, Footprints, Clock,
  X, Zap, Target, PartyPopper, Wind, Play, RefreshCw, Moon,
  Eye, Flame, Award, Heart, TrendingUp, Coffee, ChevronRight,
} from 'lucide-react';

const STORAGE_KEY = 'brainhack5_data_v1';

const DEFAULT_STATE = {
  startDate: null,
  startWeight: 60.0,
  currentWeight: 60.0,
  targetDelta: 5.0,
  todayDate: '',
  todayActions: {},
  playCredits: 3,
  maxPlayCredits: 3,
  cravingLog: [],
  successCount: 0,
  streakDays: 0,
  lastCheckDate: null,
  totalXP: 0,
};

const DAILY_ACTIONS = [
  { id: 'water',        label: '水を2L飲んだ',              emoji: '💧', xp: 10, icon: Droplet },
  { id: 'walk',         label: '15分歩いた',                emoji: '🚶‍♀️', xp: 15, icon: Footprints },
  { id: 'slow_eat',     label: 'ゆっくり食べた(20分以上)',   emoji: '🍽️', xp: 20, icon: Clock },
  { id: 'sleep',        label: '7時間以上寝た',             emoji: '😴', xp: 15, icon: Moon },
  { id: 'breathe',      label: '深呼吸3分した',             emoji: '🌬️', xp: 10, icon: Wind },
  { id: 'noticed',      label: '食欲を"観察"した',          emoji: '👀', xp: 25, icon: Eye },
  { id: 'hungry_10min', label: '空腹を10分味わった',        emoji: '🧘‍♀️', xp: 30, icon: Heart },
];

const EMOTIONS = [
  {
    id: 'stress', emoji: '😤', label: 'ストレスで食べたい',
    explain: 'ストレス時にコルチゾールが高糖質・高脂質を欲しがります。\nこれはあなたが弱いのではなく、脳の「省エネ戦略」。\n気づけた時点で勝ちです。'
  },
  {
    id: 'bored', emoji: '😑', label: '退屈で食べたい',
    explain: 'ドーパミン不足の脳は"刺激"を食べ物で補おうとします。\n3分の散歩・音楽・冷水で顔を洗うだけでも脳は満たされます。'
  },
  {
    id: 'habit', emoji: '🔁', label: '時間だから食べたい',
    explain: '時刻トリガーの習慣回路です。本当の空腹ではないかも。\n"ひと呼吸"おくだけで、回路が弱まります。'
  },
  {
    id: 'real_hunger', emoji: '🍽️', label: '本当にお腹が空いた',
    explain: '素晴らしい気づき！体の声が聞けています。\n栄養のあるものを、ゆっくり食べてあげて。'
  },
  {
    id: 'lonely', emoji: '💔', label: '寂しくて食べたい',
    explain: '"食べる"は愛情の代替行為になりやすい。\n自分に「気づいてくれてありがとう」と声をかけてあげて。'
  },
  {
    id: 'other', emoji: '💭', label: 'よくわからない',
    explain: '理由がわからなくてもOK。気づくだけで脳のパターンは変わります。\n止まれたこと自体が勝利です。'
  },
];

const MOUNTAIN_MILESTONES = [
  { pct: 0,   name: 'ベースキャンプ', emoji: '🏕️' },
  { pct: 20,  name: 'キャンプ1',      emoji: '⛺' },
  { pct: 40,  name: 'キャンプ2',      emoji: '🪵' },
  { pct: 60,  name: 'キャンプ3',      emoji: '🧗‍♀️' },
  { pct: 80,  name: '最終キャンプ',   emoji: '🔥' },
  { pct: 100, name: '頂上',           emoji: '🏔️' },
];

// ── utils ─────────────────────────────────────────────────────────────────
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const daysBetween = (a, b) => {
  const da = new Date(a + 'T00:00:00');
  const db = new Date(b + 'T00:00:00');
  return Math.floor((db - da) / (1000 * 60 * 60 * 24));
};

const loadState = () => {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
};

const saveState = (state) => {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {}
};

// ── 花火エフェクト ───────────────────────────────────────────────────────
const ConfettiBurst = () => {
  const colors = ['#f472b6', '#facc15', '#22d3ee', '#a78bfa', '#fb923c', '#4ade80'];
  const items = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 1.2 + Math.random() * 1.2,
    color: colors[i % colors.length],
    size: 6 + Math.random() * 10,
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map(p => (
        <div
          key={p.id}
          className="absolute animate-[fall_linear] rounded-sm"
          style={{
            left: `${p.left}%`,
            top: '-10%',
            width: p.size,
            height: p.size,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            animationName: 'fall',
            animationIterationCount: 1,
            animationFillMode: 'forwards',
            transform: `rotate(${Math.random() * 360}deg)`,
          }}
        />
      ))}
      <style>{`
        @keyframes fall {
          from { transform: translateY(0) rotate(0); opacity: 1; }
          to   { transform: translateY(110vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

// ── 山登りSVG ────────────────────────────────────────────────────────────
const MountainMeter = ({ percent }) => {
  // 登山者の位置を計算（底辺→頂点）
  const clamped = Math.min(100, Math.max(0, percent));
  const x = 150 - (clamped / 100) * 120 * 0; // 中央固定
  // y軸: 底(350)→頂(40)
  const y = 350 - (clamped / 100) * 310;

  return (
    <div className="relative">
      <svg viewBox="0 0 300 400" className="w-full h-auto">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#1e1b4b" />
            <stop offset="50%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="mount" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#0ea5e9" />
            <stop offset="60%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
          <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"  stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e0e7ff" />
          </linearGradient>
        </defs>

        {/* 空 */}
        <rect width="300" height="400" fill="url(#sky)" />

        {/* 星 */}
        {[[30,60],[70,30],[120,80],[220,50],[260,100],[280,30],[50,150],[250,180]].map(([cx,cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={Math.random() * 1.5 + 0.5} fill="#fef3c7">
            <animate attributeName="opacity" values="0.3;1;0.3" dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
          </circle>
        ))}

        {/* 月 */}
        <circle cx="245" cy="70" r="22" fill="#fde68a" opacity="0.9" />
        <circle cx="252" cy="64" r="22" fill="url(#sky)" opacity="0.8" />

        {/* 背景の小山 */}
        <polygon points="0,400 80,250 160,400" fill="#1e293b" opacity="0.7" />
        <polygon points="180,400 240,270 300,400" fill="#1e293b" opacity="0.7" />

        {/* メインの山 */}
        <polygon points="150,40 280,380 20,380" fill="url(#mount)" />

        {/* 雪冠 */}
        <polygon points="150,40 185,130 115,130" fill="url(#snow)" />
        <polygon points="150,40 170,85 130,85" fill="#ffffff" />

        {/* 登山ルート（点線） */}
        <path d="M 150,380 Q 130,300 145,240 T 150,40" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" fill="none" opacity="0.8" />

        {/* マイルストーン */}
        {MOUNTAIN_MILESTONES.map((m, i) => {
          const my = 350 - (m.pct / 100) * 310;
          const passed = clamped >= m.pct;
          return (
            <g key={m.pct}>
              <circle cx="150" cy={my} r="5" fill={passed ? '#facc15' : '#64748b'} stroke="#fff" strokeWidth="1.5" />
              <text x="160" y={my + 4} fontSize="11" fill={passed ? '#fef3c7' : '#cbd5e1'} fontWeight="600">
                {m.emoji} {m.name}
              </text>
            </g>
          );
        })}

        {/* 現在地マーカー */}
        <g transform={`translate(150, ${y})`}>
          <circle r="16" fill="#f472b6" opacity="0.4">
            <animate attributeName="r" values="16;22;16" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle r="12" fill="#ec4899" stroke="#fff" strokeWidth="2.5" />
          <text y="5" textAnchor="middle" fontSize="14">🧗‍♀️</text>
        </g>

        {/* 頂上の旗 */}
        {clamped >= 100 && (
          <g transform="translate(150, 40)">
            <line x1="0" y1="0" x2="0" y2="-25" stroke="#fef3c7" strokeWidth="2" />
            <polygon points="0,-25 18,-20 0,-15" fill="#ef4444" />
          </g>
        )}
      </svg>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────────────────
export default function BrainHack5() {
  const [state, setState] = useState(loadState);
  const [showCravingModal, setShowCravingModal] = useState(false);
  const [cravingStep, setCravingStep] = useState('pick'); // 'pick' | 'reflect' | 'timer' | 'done'
  const [pickedEmotion, setPickedEmotion] = useState(null);
  const [timerSec, setTimerSec] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [weightEditing, setWeightEditing] = useState(false);
  const [tempWeight, setTempWeight] = useState('');
  const timerRef = useRef(null);

  // 保存
  useEffect(() => {
    saveState(state);
  }, [state]);

  // 日付変更検知：アクションリセット
  useEffect(() => {
    const today = todayStr();
    if (state.todayDate !== today) {
      setState(s => ({
        ...s,
        todayDate: today,
        todayActions: {},
        playCredits: s.maxPlayCredits, // 毎日リセット（遊び枠）
      }));
    }
  }, []); // 初回のみ

  // ───── 進捗計算 ─────
  const delta = Math.max(0, state.startWeight - state.currentWeight);
  const progressPct = Math.min(100, (delta / state.targetDelta) * 100);
  const targetWeight = state.startWeight - state.targetDelta;
  const daysSinceStart = state.startDate ? daysBetween(state.startDate, todayStr()) + 1 : 0;
  const totalDays = 60; // 2ヶ月

  const todayXP = DAILY_ACTIONS.reduce(
    (sum, a) => sum + (state.todayActions[a.id] ? a.xp : 0),
    0
  );

  // ───── ハンドラ ─────
  const ensureStartDate = () => {
    if (!state.startDate) {
      setState(s => ({ ...s, startDate: todayStr() }));
    }
  };

  const toggleAction = (id) => {
    ensureStartDate();
    setState(s => {
      const was = !!s.todayActions[id];
      const xp = DAILY_ACTIONS.find(a => a.id === id)?.xp || 0;
      return {
        ...s,
        todayActions: { ...s.todayActions, [id]: !was },
        totalXP: Math.max(0, s.totalXP + (was ? -xp : xp)),
      };
    });
  };

  const openCraving = () => {
    setCravingStep('pick');
    setPickedEmotion(null);
    setTimerSec(0);
    setShowCravingModal(true);
  };

  const onEmotionPick = (em) => {
    setPickedEmotion(em);
    setCravingStep('reflect');
  };

  const startTimer = () => {
    setCravingStep('timer');
    setTimerSec(300); // 5分
  };

  useEffect(() => {
    if (cravingStep !== 'timer') return;
    timerRef.current = setInterval(() => {
      setTimerSec(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          onTimerDone();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [cravingStep]);

  const onTimerDone = () => {
    setCravingStep('done');
    setState(s => ({
      ...s,
      successCount: s.successCount + 1,
      totalXP: s.totalXP + 50,
      cravingLog: [
        {
          date: new Date().toISOString(),
          emotion: pickedEmotion?.id,
          emoji: pickedEmotion?.emoji,
          label: pickedEmotion?.label,
          hacked: true,
        },
        ...s.cravingLog,
      ].slice(0, 30),
    }));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3500);
  };

  const giveUp = () => {
    // 負けも記録（責めない）
    setState(s => ({
      ...s,
      cravingLog: [
        {
          date: new Date().toISOString(),
          emotion: pickedEmotion?.id,
          emoji: pickedEmotion?.emoji,
          label: pickedEmotion?.label,
          hacked: false,
        },
        ...s.cravingLog,
      ].slice(0, 30),
    }));
    setShowCravingModal(false);
  };

  const usePlayCredit = () => {
    setState(s => ({
      ...s,
      playCredits: Math.max(0, s.playCredits - 1),
    }));
  };

  const saveWeight = () => {
    const w = parseFloat(tempWeight);
    if (isNaN(w) || w <= 0) { setWeightEditing(false); return; }
    setState(s => ({
      ...s,
      currentWeight: w,
      startWeight: s.startDate ? s.startWeight : w,
      startDate: s.startDate || todayStr(),
    }));
    setWeightEditing(false);
  };

  const resetAll = () => {
    if (!window.confirm('全データをリセットします。本当によろしいですか？')) return;
    setState({ ...DEFAULT_STATE, todayDate: todayStr() });
  };

  const formatTimer = (s) => {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  // ───── レンダ ─────
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900 text-white p-4 md:p-6 font-sans relative overflow-hidden">
      {/* 背景の装飾的ぼかし */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto relative">

        {/* ════ ヘッダー ════ */}
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 px-6 py-2 rounded-full shadow-2xl border-2 border-yellow-300/60 mb-3">
            <Brain className="w-5 h-5 animate-pulse" />
            <span className="text-sm md:text-base font-black tracking-wider">BRAIN HACK 5.0</span>
            <Zap className="w-5 h-5 animate-pulse" />
          </div>
          <h1 className="text-3xl md:text-5xl font-black leading-tight">
            <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
              脳のバグを、楽しくハックする
            </span>
            <span className="block text-lg md:text-xl mt-2 text-white/80">
              💪 2ヶ月で −5kg チャレンジ 🧠
            </span>
          </h1>
        </header>

        {/* ════ 進捗バナー ════ */}
        <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-2xl p-4 md:p-5 mb-6 shadow-2xl border-2 border-yellow-300/50 animate-[pulse_3s_ease-in-out_infinite]">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Flame className="w-6 h-6 text-yellow-200" />
              <div>
                <div className="text-xs uppercase tracking-widest text-yellow-100">残り日数でカウントダウン！</div>
                <div className="text-2xl md:text-3xl font-black">
                  {state.startDate ? `Day ${daysSinceStart} / ${totalDays}` : 'スタート前'}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase tracking-widest text-yellow-100">現在の進捗</div>
              <div className="text-3xl md:text-4xl font-black">
                {delta.toFixed(1)} <span className="text-xl">/ {state.targetDelta.toFixed(1)} kg</span>
              </div>
            </div>
          </div>
          <div className="mt-3 h-3 bg-black/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-300 via-green-300 to-cyan-300 transition-all duration-700 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-1 text-right text-xs text-yellow-100 font-bold">{progressPct.toFixed(0)}%</div>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {/* ═══ 左：山登りメーター ═══ */}
          <section className="md:col-span-1 bg-black/40 backdrop-blur rounded-2xl p-4 border-2 border-purple-400/30 shadow-2xl">
            <div className="flex items-center gap-2 mb-2">
              <Mountain className="w-5 h-5 text-yellow-300" />
              <h2 className="text-sm font-black tracking-wider text-yellow-200">山登りメーター</h2>
            </div>
            <MountainMeter percent={progressPct} />
            <div className="mt-3 text-center">
              <div className="text-xs text-white/60">目標体重</div>
              <div className="text-xl font-black text-cyan-300">{targetWeight.toFixed(1)} kg</div>
            </div>

            <button
              onClick={() => { setTempWeight(state.currentWeight.toString()); setWeightEditing(true); }}
              className="mt-3 w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 py-2 px-3 rounded-xl text-xs font-bold shadow-lg transition-all hover:scale-[1.02] active:scale-95"
            >
              ⚖️ 今日の体重を記録する
            </button>
          </section>

          {/* ═══ 中央：今日の脳ハック ═══ */}
          <section className="md:col-span-2 bg-black/40 backdrop-blur rounded-2xl p-4 border-2 border-pink-400/30 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-pink-300" />
                <h2 className="text-sm font-black tracking-wider text-pink-200">今日の脳ハック（プロセスを褒める）</h2>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold bg-yellow-400/20 px-2 py-1 rounded-full border border-yellow-400/40">
                <Zap className="w-3 h-3 text-yellow-300" />
                <span className="text-yellow-200">+{todayXP} XP</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DAILY_ACTIONS.map(a => {
                const done = !!state.todayActions[a.id];
                return (
                  <button
                    key={a.id}
                    onClick={() => toggleAction(a.id)}
                    className={`
                      text-left px-3 py-2.5 rounded-xl font-bold text-sm transition-all border-2
                      ${done
                        ? 'bg-gradient-to-r from-green-400 to-emerald-500 border-green-300 text-white shadow-lg shadow-green-500/50 scale-[1.02]'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/90 hover:border-white/30'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <span className="text-lg">{a.emoji}</span>
                        <span>{a.label}</span>
                      </span>
                      <span className={`text-xs ${done ? 'text-white' : 'text-yellow-300'}`}>+{a.xp}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 text-center text-[11px] text-white/60 italic">
              数字じゃなく「行動」を祝う。脳が「安全」を感じると、勝手に変わり始める。
            </div>
          </section>
        </div>

        {/* ═══ 誘惑バトル ═══ */}
        <section className="mt-6 bg-gradient-to-br from-red-600 via-pink-600 to-purple-700 rounded-2xl p-5 border-2 border-pink-300/40 shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-yellow-200" />
            <h2 className="text-sm font-black tracking-wider text-yellow-100">誘惑バトルモード</h2>
          </div>
          <p className="text-white/90 text-xs md:text-sm mb-3">
            「食べたい！」と感じたら押す。責めない、観察する。
          </p>

          <button
            onClick={openCraving}
            className="w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-300 hover:via-orange-400 hover:to-red-400 py-5 md:py-7 rounded-2xl text-xl md:text-3xl font-black shadow-2xl border-2 border-yellow-200/60 transition-all hover:scale-[1.02] active:scale-95 animate-[pulse_2s_ease-in-out_infinite]"
          >
            🔥 食べたい！！ 🍩
          </button>

          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <div className="bg-black/30 rounded-xl py-2 border border-white/10">
              <div className="text-xs text-white/60">HACK成功</div>
              <div className="text-xl font-black text-green-300">{state.successCount}</div>
            </div>
            <div className="bg-black/30 rounded-xl py-2 border border-white/10">
              <div className="text-xs text-white/60">今日のXP</div>
              <div className="text-xl font-black text-yellow-300">{todayXP}</div>
            </div>
            <div className="bg-black/30 rounded-xl py-2 border border-white/10">
              <div className="text-xs text-white/60">累計XP</div>
              <div className="text-xl font-black text-cyan-300">{state.totalXP}</div>
            </div>
          </div>
        </section>

        {/* ═══ 遊び枠 + ログ ═══ */}
        <div className="grid md:grid-cols-2 gap-5 mt-5">

          {/* 遊び枠 */}
          <section className="bg-black/40 backdrop-blur rounded-2xl p-4 border-2 border-orange-400/30 shadow-2xl">
            <div className="flex items-center gap-2 mb-2">
              <PartyPopper className="w-5 h-5 text-orange-300" />
              <h2 className="text-sm font-black tracking-wider text-orange-200">今日の遊び枠 🎮</h2>
            </div>
            <p className="text-xs text-white/70 mb-3 italic">
              「禁止」は脳を暴走させる。1日{state.maxPlayCredits}回まで"遊んで"OK。
            </p>
            <div className="flex gap-2 justify-center mb-3">
              {Array.from({ length: state.maxPlayCredits }).map((_, i) => {
                const used = i >= state.playCredits;
                return (
                  <div
                    key={i}
                    className={`
                      w-14 h-14 rounded-2xl flex items-center justify-center text-2xl
                      transition-all border-2
                      ${used
                        ? 'bg-white/5 border-white/10 grayscale opacity-40'
                        : 'bg-gradient-to-br from-orange-400 to-pink-500 border-yellow-200 shadow-lg scale-110'
                      }
                    `}
                  >
                    🍫
                  </div>
                );
              })}
            </div>
            <button
              onClick={usePlayCredit}
              disabled={state.playCredits === 0}
              className={`
                w-full py-2 rounded-xl text-sm font-bold transition-all
                ${state.playCredits === 0
                  ? 'bg-white/5 text-white/30 cursor-not-allowed'
                  : 'bg-gradient-to-r from-orange-500 to-pink-500 hover:scale-[1.02] active:scale-95 shadow-lg'
                }
              `}
            >
              {state.playCredits === 0 ? '今日はもう使い切った 🌙' : `🍫 1個使う（残り ${state.playCredits}）`}
            </button>
          </section>

          {/* 脳のログ */}
          <section className="bg-black/40 backdrop-blur rounded-2xl p-4 border-2 border-cyan-400/30 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-5 h-5 text-cyan-300" />
              <h2 className="text-sm font-black tracking-wider text-cyan-200">脳の観察ログ</h2>
            </div>
            {state.cravingLog.length === 0 ? (
              <div className="text-sm text-white/50 italic text-center py-6">
                まだ観察なし。<br />「食べたい！」を押したら記録されるよ 👀
              </div>
            ) : (
              <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {state.cravingLog.slice(0, 10).map((l, i) => {
                  const d = new Date(l.date);
                  const t = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                  return (
                    <li
                      key={i}
                      className={`
                        flex items-center gap-2 px-3 py-2 rounded-xl text-xs
                        ${l.hacked ? 'bg-green-500/20 border border-green-400/40' : 'bg-white/5 border border-white/10'}
                      `}
                    >
                      <span className="text-xl">{l.emoji || '💭'}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold truncate">{l.label || '（理由なし）'}</div>
                        <div className="text-[10px] text-white/50">{t}</div>
                      </div>
                      <span className={`text-[10px] font-bold ${l.hacked ? 'text-green-300' : 'text-white/50'}`}>
                        {l.hacked ? 'HACK✨' : 'OK🍩'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* ═══ フッター ═══ */}
        <footer className="mt-8 text-center text-xs text-white/40 pb-4">
          <div className="mb-2">脳を責めず、観察して、遊ぶ。それが一番強いダイエット。💖</div>
          <button onClick={resetAll} className="inline-flex items-center gap-1 text-white/30 hover:text-white/60 transition-colors">
            <RefreshCw className="w-3 h-3" /> 全データリセット
          </button>
        </footer>
      </div>

      {/* ════ 誘惑バトルモーダル ════ */}
      {showCravingModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-3xl p-6 max-w-md w-full border-2 border-pink-400/50 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCravingModal(false)}
              className="absolute top-3 right-3 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Step 1: 感情ピック */}
            {cravingStep === 'pick' && (
              <>
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">🧠💭</div>
                  <h3 className="text-xl font-black">どんな気持ち？</h3>
                  <p className="text-xs text-white/70 mt-1">責めない。観察するだけ。</p>
                </div>
                <div className="space-y-2">
                  {EMOTIONS.map(em => (
                    <button
                      key={em.id}
                      onClick={() => onEmotionPick(em)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-left hover:scale-[1.02]"
                    >
                      <span className="text-2xl">{em.emoji}</span>
                      <span className="flex-1 font-bold text-sm">{em.label}</span>
                      <ChevronRight className="w-4 h-4 text-white/50" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 2: 解説 */}
            {cravingStep === 'reflect' && pickedEmotion && (
              <>
                <div className="text-center mb-4">
                  <div className="text-5xl mb-2">{pickedEmotion.emoji}</div>
                  <h3 className="text-lg font-black">{pickedEmotion.label}</h3>
                </div>
                <div className="bg-black/30 rounded-2xl p-4 mb-4 border border-white/10">
                  <div className="text-xs text-pink-300 font-bold mb-2 flex items-center gap-1">
                    <Brain className="w-3 h-3" /> 脳が起こしてること
                  </div>
                  <p className="text-sm whitespace-pre-line leading-relaxed">{pickedEmotion.explain}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={giveUp}
                    className="py-3 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-bold border border-white/20 transition-all"
                  >
                    🍩 今日は食べる
                  </button>
                  <button
                    onClick={startTimer}
                    className="py-3 rounded-xl bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 hover:scale-[1.02] text-sm font-bold shadow-lg transition-all active:scale-95"
                  >
                    <Play className="w-3 h-3 inline mr-1" /> 5分チャレンジ
                  </button>
                </div>
              </>
            )}

            {/* Step 3: タイマー */}
            {cravingStep === 'timer' && (
              <>
                <div className="text-center">
                  <div className="text-5xl mb-3 animate-pulse">🧘‍♀️</div>
                  <h3 className="text-lg font-black mb-2">5分、呼吸しよう</h3>
                  <div className="text-7xl font-black bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent tabular-nums">
                    {formatTimer(timerSec)}
                  </div>
                  <p className="text-xs text-white/70 mt-3 mb-4">
                    吸って4秒・止めて4秒・吐いて6秒。<br />
                    食欲の波は3〜5分で必ず引きます。
                  </p>
                  <button
                    onClick={giveUp}
                    className="text-xs text-white/50 hover:text-white/80 underline"
                  >
                    やっぱり食べる（OK、責めない）
                  </button>
                </div>
              </>
            )}

            {/* Step 4: 完了 */}
            {cravingStep === 'done' && (
              <>
                <div className="text-center relative">
                  <ConfettiBurst />
                  <div className="text-6xl mb-3 animate-bounce">🎉</div>
                  <div className="text-3xl font-black bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent mb-2">
                    BRAIN HACK<br />SUCCESS!!
                  </div>
                  <p className="text-sm text-white/90 mb-1">+50 XP 🧠⚡</p>
                  <p className="text-xs text-white/60 mb-5">脳を観察できた。これが一番大きな勝利。</p>
                  <button
                    onClick={() => setShowCravingModal(false)}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-green-400 to-cyan-500 font-black shadow-lg hover:scale-[1.02] transition-all"
                  >
                    🏔️ 山を登り続ける
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ════ 成功オーバーレイ（画面全体） ════ */}
      {showSuccess && (
        <div className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center">
          <ConfettiBurst />
          <div className="bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 px-8 py-6 rounded-3xl shadow-2xl border-4 border-yellow-200 animate-bounce">
            <div className="text-5xl font-black text-center">
              🏆 BRAIN HACK SUCCESS!! 🏆
            </div>
            <div className="text-center text-sm font-bold mt-2">+50 XP 獲得！</div>
          </div>
        </div>
      )}

      {/* ════ 体重入力モーダル ════ */}
      {weightEditing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-6 max-w-sm w-full border-2 border-cyan-400/50">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">⚖️</div>
              <h3 className="text-lg font-black">今日の体重</h3>
              <p className="text-xs text-white/60 mt-1">数字は進捗を測るだけ。一喜一憂しないでね。</p>
            </div>
            <input
              type="number"
              step="0.1"
              value={tempWeight}
              onChange={e => setTempWeight(e.target.value)}
              className="w-full text-center text-3xl font-black py-3 bg-white/10 border-2 border-white/20 rounded-2xl focus:outline-none focus:border-cyan-400"
              placeholder="60.0"
            />
            <div className="text-center text-xs text-white/50 mt-1 mb-4">kg</div>

            {!state.startDate && (
              <div className="bg-yellow-500/20 border border-yellow-400/40 rounded-xl p-2 mb-3 text-xs">
                💡 初回記録: ここがスタート体重になります（目標 {state.targetDelta}kg減）
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setWeightEditing(false)}
                className="py-3 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-sm"
              >
                キャンセル
              </button>
              <button
                onClick={saveWeight}
                className="py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 font-black shadow-lg hover:scale-[1.02] transition-all text-sm"
              >
                記録する 💪
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
