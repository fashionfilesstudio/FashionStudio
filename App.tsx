import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, BookOpen, Sparkles } from 'lucide-react';
import {
  loadPlayer, savePlayer, levelFor, defaultPlayer, ACHIEVEMENTS,
} from './game/progress';
import { GAME_MODES, getMode, dailyChallengeFor, todayKey } from './game/content';
import type { ChallengeResult, GameMode, PlayerState } from './game/types';
import { Header, ModeCard, ProfilePanel, DailyCard } from './components/Dashboard';
import { ModeRunner } from './components/ModeRunner';
import { Chip, LoadingScreen } from './components/ui';

type View = { name: 'loading' } | { name: 'welcome' } | { name: 'dash' } | { name: 'mode'; id: string } | { name: 'about' };

export default function App() {
  const [view, setView] = useState<View>({ name: 'loading' });
  const [player, setPlayer] = useState<PlayerState>(defaultPlayer);
  const [nameDraft, setNameDraft] = useState('');
  const [dailySelected, setDailySelected] = useState<string | null>(null);

  type Achievement_ = (typeof ACHIEVEMENTS)[number];

  const unlock = (p: PlayerState, newIds: string[]): Achievement_[] => {
    const before = new Set(p.achievements);
    return newIds.filter((id) => !before.has(id)).map((id) => ACHIEVEMENTS.find((a) => a.id === id)!);
  };

  useEffect(() => {
    const p = loadPlayer();
    setPlayer(p);
    setNameDraft(p.name);
    const t = setTimeout(() => {
      setView(p.onboarded ? { name: 'dash' } : { name: 'welcome' });
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  const update = (p: PlayerState) => {
    setPlayer(p);
    savePlayer(p);
  };

  const daily = useMemo(() => dailyChallengeFor(todayKey()), []);

  const grantXp = (p: PlayerState, xp: number): PlayerState => ({ ...p, xp: p.xp + xp });

  const evaluateAchievements = (p: PlayerState): string[] => {
    const ids: string[] = [];
    if (Object.keys(p.completed).length >= 1) ids.push('first-steps');
    const done = (m: string) => (p.modeStats[m]?.bestPercent ?? 0) > 0;
    if (done('color-lab')) ids.push('colorist');
    if (done('design-challenge')) ids.push('couturier');
    if (done('fabric-detective')) ids.push('detective');
    if (done('fashion-through-time')) ids.push('historian');
    if (done('styling-room')) ids.push('stylist');
    if (done('final-collection')) ids.push('director');
    if (Object.values(p.modeStats).some((s) => s.bestPercent >= 100)) ids.push('flawless');
    if (levelFor(p.xp).level >= 5) ids.push('scholar');
    if (GAME_MODES.every((m) => done(m.id))) ids.push('all-modes');
    if (p.dailyDone) ids.push('daily');
    return ids;
  };

  const commitChallenge = (modeId: string, chId: string, score: { score: number; max: number }): ChallengeResult => {
    let p = { ...player };
    p.completed = { ...p.completed, [chId]: score };
    const prevBest = p.modeStats[modeId]?.bestPercent ?? 0;
    const percent = Math.round((score.score / score.max) * 100);
    p.modeStats = {
      ...p.modeStats,
      [modeId]: { bestPercent: Math.max(prevBest, percent), completions: (p.modeStats[modeId]?.completions ?? 0) + 1 },
    };
    const xpGained = Math.round(score.score);
    p = grantXp(p, xpGained);
    const achieved = evaluateAchievements(p);
    const newAchievements = unlock(p, achieved);
    p.achievements = Array.from(new Set([...p.achievements, ...achieved]));
    update(p);
    const mode = getMode(modeId);
    return {
      earned: score.score,
      max: score.max,
      percent,
      xpGained,
      newAchievements,
      isFinal: modeId === 'final-collection',
    };
  };

  const dailyDone = player.dailyDone === todayKey();
  const handleDaily = (id: string) => {
    if (dailyDone) return;
    setDailySelected(id);
    const correct = id === daily.correct;
    let p: PlayerState = { ...player, dailyDone: todayKey() };
    if (correct) p = grantXp(p, 15);
    const achieved = evaluateAchievements(p);
    p.achievements = Array.from(new Set([...p.achievements, ...achieved]));
    update(p);
  };

  const continueTarget = useMemo(() => {
    const next = GAME_MODES.find((m) => (player.modeStats[m.id]?.bestPercent ?? 0) < 100);
    return next ?? GAME_MODES[GAME_MODES.length - 1];
  }, [player.modeStats]);

  if (view.name === 'loading') {
    return (
      <div className="min-h-screen bg-ivory-100">
        <LoadingScreen label="Opening the fashion files…" />
      </div>
    );
  }

  if (view.name === 'welcome') {
    return (
      <div className="min-h-screen bg-ivory-100">
        <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-2">
          <div className="relative hidden lg:block">
            <img
              src="https://images.pexels.com/photos/33976561/pexels-photo-33976561.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
              alt="Fashion editorial"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-chocolate-700/60 via-transparent to-transparent" />
            <p className="absolute bottom-8 left-8 font-display text-3xl italic text-ivory-100">"Fashion is the armor to survive the reality of everyday life." — Bill Cunningham</p>
          </div>
          <div className="flex flex-col justify-center px-6 py-16 sm:px-12">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <p className="eyebrow">A fashion education game</p>
              <h1 className="mt-3 font-display text-5xl font-medium leading-[1.1] text-burgundy-600 sm:text-6xl">
                The Fashion<br />Files
              </h1>
              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-chocolate-400">Think. Design. Create.</p>
              <p className="mt-6 max-w-md text-base leading-relaxed text-chocolate-500">
                You have just been hired as a <strong>Junior Creative Director</strong> at Maison Lumière, a modern design studio.
                Six departments, dozens of hands-on challenges, one final collection. Real fashion knowledge, earned by doing.
              </p>
              <div className="mt-8 max-w-md space-y-2">
                <label className="eyebrow" htmlFor="player-name">Your creative name</label>
                <input
                  id="player-name"
                  className="input-line text-lg"
                  placeholder="e.g. Coco, Vivi, Rei…"
                  value={nameDraft}
                  maxLength={24}
                  onChange={(e) => setNameDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && nameDraft.trim()) {
                      update({ ...player, name: nameDraft.trim(), onboarded: true });
                      setView({ name: 'dash' });
                    }
                  }}
                />
              </div>
              <button
                className="btn-primary mt-6"
                disabled={!nameDraft.trim()}
                onClick={() => {
                  update({ ...player, name: nameDraft.trim(), onboarded: true });
                  setView({ name: 'dash' });
                }}
              >
                Enter the studio <ArrowRight className="h-4 w-4" />
              </button>
              <div className="mt-10 flex flex-wrap gap-2">
                {['Color theory', 'Design', 'Fabrics', 'History', 'Styling', 'Collections'].map((t) => (
                  <Chip key={t}><Sparkles className="h-3 w-3" /> {t}</Chip>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  if (view.name === 'mode') {
    const mode = getMode(view.id);
    if (!mode) return null;
    return (
      <div className="min-h-screen bg-ivory-100">
        <Header
          player={player}
          onRename={(n) => update({ ...player, name: n || player.name })}
          onHome={() => setView({ name: 'dash' })}
        />
        <ModeRunner mode={mode} onExit={() => setView({ name: 'dash' })} onComplete={commitChallenge} />
      </div>
    );
  }

  // Dashboard
  return (
    <div className="min-h-screen bg-ivory-100 pb-24">
      <Header player={player} onRename={(n) => update({ ...player, name: n || player.name })} onHome={() => setView({ name: 'dash' })} />
      <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <section className="relative mb-10 overflow-hidden rounded-3xl">
          <img
            src="https://images.pexels.com/photos/9849661/pexels-photo-9849661.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
            alt="Fashion studio mood board"
            className="h-64 w-full object-cover sm:h-72"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-chocolate-700/85 via-chocolate-700/50 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10">
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="text-[11px] font-semibold uppercase tracking-[0.3em] text-rose-300">
              Welcome back, {player.name || 'director'}
            </motion.p>
            <motion.h2 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-2 max-w-lg font-display text-3xl font-medium text-ivory-100 sm:text-4xl">
              The studio is waiting. Where to today?
            </motion.h2>
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="btn-primary" onClick={() => setView({ name: 'mode', id: continueTarget.id })}>
                Continue: {continueTarget.title} <ArrowRight className="h-4 w-4" />
              </button>
              <button className="btn-secondary !border-ivory-100/50 !text-ivory-100 hover:!border-ivory-100" onClick={() => setView({ name: 'about' })}>
                <BookOpen className="h-4 w-4" /> How it works
              </button>
            </div>
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <DailyCard
              prompt={daily.prompt}
              options={daily.options}
              done={dailyDone}
              correct={daily.correct}
              explanation={daily.explanation}
              selected={dailyDone ? dailySelected : null}
              onSelect={handleDaily}
            />

            <section>
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <p className="eyebrow">The curriculum</p>
                  <h3 className="font-display text-2xl font-medium text-chocolate-600">Six departments, one studio</h3>
                </div>
                <p className="text-xs text-chocolate-300">{GAME_MODES.filter((m) => (player.modeStats[m.id]?.bestPercent ?? 0) > 0).length}/6 explored</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                {GAME_MODES.map((m: GameMode, i: number) => (
                  <ModeCard
                    key={m.id}
                    mode={m}
                    bestPercent={player.modeStats[m.id]?.bestPercent ?? 0}
                    locked={false}
                    delay={i * 0.06}
                    onOpen={() => setView({ name: 'mode', id: m.id })}
                  />
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <ProfilePanel player={player} />
            <div className="card p-6">
              <p className="eyebrow mb-2">Career tracker</p>
              <ul className="space-y-2.5">
                {GAME_MODES.map((m) => {
                  const pct = player.modeStats[m.id]?.bestPercent ?? 0;
                  return (
                    <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-chocolate-500">{m.title}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${pct >= 100 ? 'bg-sage-200/60 text-sage-500' : pct > 0 ? 'bg-rose-200/50 text-burgundy-600' : 'bg-ivory-200 text-chocolate-300'}`}>
                        {pct >= 100 ? 'Mastered' : pct > 0 ? `${pct}%` : 'New'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {view.name === 'about' && <AboutModal onClose={() => setView({ name: 'dash' })} />}
        </AnimatePresence>
      </main>
    </div>
  );
}

function AboutModal({ onClose }: { onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-chocolate-700/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 24 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-ivory-100 p-8">
        <h3 className="font-display text-2xl font-medium text-burgundy-600">How the studio works</h3>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-chocolate-500">
          <li><strong className="text-chocolate-600">Six departments.</strong> Color Lab, Design Challenge, Fabric Detective, Fashion Through Time, Styling Room and the Final Collection — each with 6+ challenges of rising difficulty.</li>
          <li><strong className="text-chocolate-600">Earn XP, level up.</strong> Every challenge awards XP. Levels run from Intern to Creative Director.</li>
          <li><strong className="text-chocolate-600">Learn from every answer.</strong> Nothing is guesswork — each choice comes with the reasoning and the real terminology.</li>
          <li><strong className="text-chocolate-600">Daily challenge.</strong> One fresh question every day for bonus XP.</li>
          <li><strong className="text-chocolate-600">Progress is saved</strong> automatically on this device. No account needed.</li>
        </ul>
        <button className="btn-primary mt-6 w-full" onClick={onClose}>Understood</button>
      </motion.div>
    </motion.div>
  );
}
