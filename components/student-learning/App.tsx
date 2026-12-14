'use client';

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowLeft, ArrowRight, Atom, BookOpen, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Compass, FlaskConical, Flower2, Globe2, GraduationCap, History, ImagePlus, Layers3, LayoutGrid, Lightbulb, Maximize2, MessageCircle, MoveUpRight, Pause, Play, Plus, RotateCcw, Send, ShieldCheck, Sparkles, SquareFunction, Upload, Volume2, X } from 'lucide-react';
import { lessons } from './data/lessons';
import type { Grade, SubjectId } from './types';
import { buildClassroom } from './openmaicBridge';
import SpatialScene from './components/SpatialScene';
const GeometryBoard = lazy(() => import('./components/GeometryBoard'));

const icons = { chinese: BookOpen, math: SquareFunction, english: MessageCircle, physics: Atom, chemistry: FlaskConical, biology: Flower2, geography: Globe2, civics: ShieldCheck };
type Saved = Partial<Record<SubjectId, boolean>>;
type Attempt = { subject: SubjectId; correct: boolean; date: string };
type Message = { role: 'user' | 'tutor'; text: string };
const isSubject = (value: unknown): value is SubjectId => lessons.some(lesson => lesson.id === value);
const safeRead = <T,>(key: string, fallback: T, valid: (value: unknown) => boolean): T => { try { const raw = localStorage.getItem(key); const value: unknown = raw ? JSON.parse(raw) : fallback; return valid(value) ? value as T : fallback; } catch { return fallback; } };
const validSaved = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value) && Object.entries(value).every(([id, flag]) => isSubject(id) && typeof flag === 'boolean');
const validAttempts = (value: unknown) => Array.isArray(value) && value.every(item => item !== null && typeof item === 'object' && isSubject(item.subject) && typeof item.correct === 'boolean' && typeof item.date === 'string');
const validVisited = (value: unknown) => Array.isArray(value) && value.every(isSubject);
const safeWrite = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
function Mark({small = false}: { small?: boolean }) { return <svg width={small ? 27 : 36} height={small ? 27 : 36} viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect width="40" height="40" rx="13" fill="#6554E8"/><path d="M11 15c5-5 13-5 18 0M11 23c5 5 13 5 18 0" stroke="white" strokeWidth="3.5" strokeLinecap="round"/><path d="M15 14v12m10-12v12" stroke="white" strokeWidth="3.5" strokeLinecap="round"/><circle cx="15" cy="12" r="2" fill="#C8EEA3"/><circle cx="25" cy="12" r="2" fill="#C8EEA3"/></svg>; }

export default function App() {
  const [subject, setSubject] = useState<SubjectId>('chinese');
  const lesson = lessons.find(l => l.id === subject)!;
  const course = useMemo(() => buildClassroom(lesson), [lesson]);
  const question = course.scenes[0].content.type === 'quiz' ? course.scenes[0].content.questions[0] : null;
  const [step, setStep] = useState(0);
  const [parameter, setParameter] = useState(lesson.parameterDefault);
  const [playing, setPlaying] = useState(true);
  const [mode, setMode] = useState<'scene' | 'notes' | 'quiz'>('scene');
  const [view2d, setView2d] = useState(false);
  const [mobileTutorOpen, setMobileTutorOpen] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<Saved>(() => safeRead('zhiliao.saved.v1', {}, validSaved));
  const [attempts, setAttempts] = useState<Attempt[]>(() => safeRead('zhiliao.attempts.v1', [], validAttempts));
  const [visited, setVisited] = useState<SubjectId[]>(() => safeRead('zhiliao.visited.v1', ['chinese'], validVisited));
  const [navigation, setNavigation] = useState<'learn' | 'saved' | 'history'>('learn');
  const [modal, setModal] = useState<'upload' | 'about' | null>(null);
  const [filter, setFilter] = useState<Grade | '全部学段'>('全部学段');
  const [showGrade, setShowGrade] = useState(false);
  const [image, setImage] = useState<{url: string; name: string} | null>(null);
  const [toast, setToast] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [chat, setChat] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const storageWarned = useRef(false);
  function persist(key: string, value: unknown) { if (!safeWrite(key, value) && !storageWarned.current) { storageWarned.current = true; setToast('此浏览器暂时无法保存记录；当前会话仍可正常学习。'); } }

  const notify = (text: string) => setToast(text);
  const stopVoice = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); setSpeaking(false); };
  function navigate(next: 'learn' | 'saved' | 'history') { stopVoice(); setMobileTutorOpen(false); setNavigation(next); }
  function choose(id: SubjectId) { stopVoice(); setMobileTutorOpen(false); setSubject(id); setStep(0); setParameter(lessons.find(l => l.id === id)!.parameterDefault); setReveal(false); setMode('scene'); setSelected(null); setSubmitted(false); setView2d(false); setChat([]); setInput(''); navigate('learn'); setVisited(old => old.includes(id) ? old : [...old, id]); }
  function goStep(index: number) { stopVoice(); const next = Math.max(0, Math.min(3, index)); setStep(next); setReveal(false); if (subject === 'chemistry') setParameter([25,0,25,100][next]); if (subject === 'geography' && next === 1) setParameter(6); if (subject === 'geography' && next === 2) setParameter(12); }
  useEffect(() => { persist('zhiliao.saved.v1', saved); }, [saved]);
  useEffect(() => { persist('zhiliao.attempts.v1', attempts); }, [attempts]);
  useEffect(() => { persist('zhiliao.visited.v1', visited); }, [visited]);
  useEffect(() => { if (!toast) return; const id = setTimeout(() => setToast(''), 3800); return () => clearTimeout(id); }, [toast]);
  useEffect(() => { chatRef.current?.scrollTo({top: chatRef.current.scrollHeight, behavior:'smooth'}); }, [chat]);
  useEffect(() => { if (modal === null && (!mobileTutorOpen || window.innerWidth > 580)) return; const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, [modal, mobileTutorOpen]);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') { setModal(null); setShowGrade(false); setMobileTutorOpen(false); } const tag = (e.target as HTMLElement).tagName; if (['INPUT','TEXTAREA','SELECT'].includes(tag) || modal) return; if (e.key === 'ArrowRight') goStep(step + 1); if (e.key === 'ArrowLeft') goStep(step - 1); }; window.addEventListener('keydown', handler); return () => window.removeEventListener('keydown',handler); });
  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }, []);
  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, [image]);

  function narrate() {
    if (speaking) { stopVoice(); return; }
    if (!('speechSynthesis' in window)) { notify('当前浏览器不支持朗读，请阅读右侧的分步讲解。'); return; }
    const action = course.scenes[0].actions?.[step];
    if (action?.type !== 'speech') return;
    const utterance = new SpeechSynthesisUtterance(action.text);
    utterance.lang = 'zh-CN'; utterance.rate = 0.91;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith('zh') && /Tingting|Xiaoxiao|普通|中文/.test(v.name)) ?? voices.find(v => v.lang.startsWith('zh'));
    if (voice) utterance.voice = voice;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => { setSpeaking(false); notify('朗读暂不可用，文字讲解仍可正常使用。'); };
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance); setSpeaking(true);
  }
  function ask(text: string) {
    if (!text.trim()) return;
    const matched = lesson.prompts.find(p => p.question === text || (text.length > 3 && (p.question.includes(text) || text.includes(p.question.replace(/[？?]/g, '')))));
    const answer = matched?.answer ?? (text.includes('这一步') || text.includes('不懂') ? `${lesson.steps[step].answer} 你可以先点击「看一点提示」，再拖动图里的参数观察变化。` : `这版是精选样题体验，尚未接入自由对话模型。关于这道题，可以先看：${lesson.prompts[0].question} ${lesson.prompts[0].answer}`);
    setChat(old => [...old, {role:'user',text}, {role:'tutor',text:answer}]); setInput('');
  }
  function upload(file?: File) {
    if (!file) return;
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) { notify('请选择 JPG、PNG 或 WebP 图片。'); return; }
    if (file.size > 10 * 1024 * 1024) { notify('图片需小于 10 MB，请压缩后再试。'); return; }
    setImage({url:URL.createObjectURL(file),name:file.name});
  }
  function submitQuiz() {
    if (selected === null) return;
    setSubmitted(true); const correct = question?.answer?.includes(String(selected)) ?? false;
    setAttempts(old => [...old, {subject, correct, date:new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}]);
    if (correct) notify('这一题掌握了！再用自己的话讲一遍，会记得更牢。');
  }
  function exportCourse() {
    const blob = new Blob([JSON.stringify(course,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download=`知了-${lesson.name}-OpenMAIC课程.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000); notify('已导出 OpenMAIC DSL 格式的讲解与练习数据。');
  }
  const current = lesson.steps[step];
  const Icon = icons[subject];
  const visibleLessons = lessons.filter(l => filter === '全部学段' || l.grade === filter);
  const progressCount = new Set(attempts.filter(a => a.correct).map(a => a.subject)).size;

  return <div className="app-shell" style={{'--subject':lesson.color,'--subject-tint':lesson.tint} as React.CSSProperties}>
    <aside className="sidebar">
      <a className="brand" href="#" onClick={e => {e.preventDefault();navigate('learn');}}><Mark/><span>知了<span className="brand-en">ZHILIAO</span></span></a>
      <div className="workspace-label">我的学习空间 <span>学生版</span></div>
      <nav aria-label="主要导航">
        <button className={navigation === 'learn' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('learn')}><LayoutGrid size={19}/>学科探索<span className="nav-dot"/></button>
        <button className={navigation === 'saved' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('saved')}><Bookmark size={19}/>我的收藏<span className="nav-count">{Object.values(saved).filter(Boolean).length}</span></button>
        <button className={navigation === 'history' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('history')}><History size={19}/>学习足迹</button>
      </nav>
      <div className="side-divider"/>
      <div className="side-caption">探索更多可能</div>
      <button className="nav-item" onClick={() => setModal('upload')}><ImagePlus size={19}/>带着问题来<Plus size={15} className="right-icon"/></button>
      <button className="nav-item" onClick={() => setModal('about')}><Layers3 size={19}/>关于学习实验室</button>
      <div className="side-progress"><div className="tiny-spark"><Sparkles size={18}/></div><strong>一点点懂，就是进步</strong><p>已经探索 {visited.length} 个学科<br/>掌握 {progressCount} 道巩固练习</p><div className="mini-progress"><span style={{width:`${progressCount / 8 * 100}%`}}/></div><span className="progress-caption">不赶进度，只求看懂。</span></div>
      <button className="side-help" onClick={() => setModal('about')}><CircleHelp size={17}/>使用帮助<MoveUpRight size={15}/></button>
      <div className="side-base">Based on <a href="https://github.com/THU-MAIC/OpenMAIC" target="_blank" rel="noreferrer">OpenMAIC ↗</a></div>
    </aside>

    <main className="main-shell">
      <header className="topbar"><div className="breadcrumb"><span>学习空间</span><ChevronRight size={13}/><strong>{navigation === 'learn' ? '学科探索' : navigation === 'saved' ? '我的收藏' : '学习足迹'}</strong></div><div className="top-actions"><span className="preview-pill"><i/>互动原型 · 精选样题</span><button className="icon-btn" aria-label="帮助" onClick={() => setModal('about')}><CircleHelp size={19}/></button><div className="avatar">同学</div></div></header>
      <div className="main-content">
        {navigation === 'learn' ? <>
          <section className="welcome"><div><div className="eyebrow"><span/> 好奇心，是最好的开始</div><h1>把难题，讲到你明白<span>。</span></h1><p>换个角度看知识，让每一个「为什么」都有回应。</p></div><button className="new-question" onClick={() => setModal('upload')}><ImagePlus size={18}/>带着我的题目来<ArrowRight size={17}/></button></section>
          <section className="subject-section" aria-label="八大学科"><div className="section-head"><h2>今天，想看懂什么？<span>8 个学科 · 8 种发现</span></h2><div className="grade-select"><button onClick={() => setShowGrade(!showGrade)} aria-expanded={showGrade}><GraduationCap size={15}/>{filter}<ChevronDown size={13}/></button>{showGrade && <div className="grade-menu">{(['全部学段','小学','初中','高中'] as const).map(g => <button key={g} onClick={() => {setFilter(g);setShowGrade(false);}}>{g}{filter === g && <Check size={14}/>}</button>)}</div>}</div></div><div className="subject-list">{visibleLessons.map(l => {const SIcon = icons[l.id];return <button key={l.id} className={`subject-card ${subject === l.id ? 'selected' : ''}`} onClick={() => choose(l.id)} style={{'--tile-color':l.color,'--tile-tint':l.tint} as React.CSSProperties}><span className="subject-icon"><SIcon size={22} strokeWidth={1.8}/></span><span>{l.name}</span><small>{l.english}</small>{subject === l.id && <span className="subject-indicator"/>}</button>;})}</div>{filter !== '全部学段' && <div className="filter-note">{visibleLessons.length === 0 ? '本版暂未收录该学段的专属样题，当前演示保持不变。' : '筛选的是本版样题所属学段；八科的完整学段课程仍待扩展。'}<button onClick={() => setFilter('全部学段')}>查看全部八科</button></div>}</section>
          <section className="learning-layout">
            <div className="lesson-card">
              <div className="lesson-heading"><div className="lesson-meta"><span className="subject-badge"><Icon size={13}/>{lesson.name}</span><span>{lesson.grade} · {lesson.chapter}</span><span className="meta-time"><Clock3 size={12}/>{lesson.duration}</span></div><div className="lesson-title-row"><div><h2>{lesson.title}</h2><p>{lesson.subtitle}</p></div><button className={`icon-btn save-button ${saved[subject] ? 'is-saved' : ''}`} aria-label={saved[subject] ? '取消收藏' : '收藏本题'} title={saved[subject] ? '取消收藏' : '收藏本题'} onClick={() => setSaved(old => ({...old,[subject]:!old[subject]}))}><Bookmark size={20} fill={saved[subject] ? 'currentColor' : 'none'}/></button></div></div>
              <div className="lesson-tabs" role="tablist"><button role="tab" aria-selected={mode === 'scene'} className={mode === 'scene' ? 'selected' : ''} onClick={() => setMode('scene')}><Layers3 size={16}/>互动演示</button><button role="tab" aria-selected={mode === 'notes'} className={mode === 'notes' ? 'selected' : ''} onClick={() => setMode('notes')}><BookOpen size={16}/>思路拆解</button><button role="tab" aria-selected={mode === 'quiz'} className={mode === 'quiz' ? 'selected' : ''} onClick={() => setMode('quiz')}><SquareFunction size={16}/>巩固练习{attempts.some(a => a.subject === subject && a.correct) && <span className="tab-completed"/>}</button></div>
              {mode === 'scene' && <>
                <div className="scene-container" ref={sceneRef}><div className="scene-topline"><span className="scene-kind"><i/>{!view2d ? '3D 互动场景' : '2D 对照验证'}</span><span>{lesson.sceneTitle}</span></div>
                  <div className="scene-art" key={`${subject}-${sceneKey}-${view2d}`}>{subject === 'math' && view2d ? <Suspense fallback={<div className="scene-loading">正在准备平面对照…</div>}><GeometryBoard step={step} parameter={parameter}/></Suspense> : <SpatialScene subject={subject} step={step} parameter={parameter} playing={playing}/>}</div>
                  <div className="scene-bottomline"><span>{lesson.sceneHint}</span><div>{subject === 'math' && <button className={view2d ? 'switch-view active' : 'switch-view'} onClick={() => setView2d(!view2d)}>{view2d ? '看 3D 立体' : '看 2D 拆解'}</button>}<button aria-label={playing ? '暂停动画' : '播放动画'} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15}/> : <Play size={15}/>}</button><button aria-label="重置视角和参数" onClick={() => {setSceneKey(k => k + 1);setParameter(lesson.parameterDefault);}}><RotateCcw size={15}/></button><button aria-label="全屏查看" onClick={() => {if (document.fullscreenElement) { void document.exitFullscreen?.(); } else if (typeof sceneRef.current?.requestFullscreen === 'function') { void sceneRef.current.requestFullscreen().catch(() => notify('当前浏览器不支持全屏，可以横屏观看。')); } else { notify('当前浏览器不支持全屏，可以横屏观看。'); }}}><Maximize2 size={15}/></button></div></div>
                </div>
                <div className="parameter-control"><div><span><span className="slider-dot"/>{lesson.parameterLabel}</span><strong>{parameter}<small>{lesson.parameterUnit}</small></strong></div><input aria-label={lesson.parameterLabel} type="range" min={lesson.parameterMin} max={lesson.parameterMax} value={parameter} onChange={e => setParameter(Number(e.target.value))}/><div className="range-endpoints"><span>{lesson.parameterMin}{lesson.parameterUnit}</span><span>拖动一下，看看会发生什么</span><span>{lesson.parameterMax}{lesson.parameterUnit}</span></div></div>
              </>}
              {mode === 'notes' && <div className="notes-panel"><div className="notes-intro"><Lightbulb size={21}/><div><h3>先找到线索，再一步步推出来</h3><p>点选步骤，右侧讲解会同步切换。</p></div></div>{lesson.steps.map((s,i) => <button className={`note-step ${i === step ? 'active' : ''}`} key={s.title} onClick={() => goStep(i)}><span>{String(i+1).padStart(2,'0')}</span><div><h3>{s.title}</h3><p>{s.text}</p><small>{s.focus}</small></div><ChevronRight size={17}/></button>)}</div>}
              {mode === 'quiz' && question && <div className="quiz-panel"><div className="quiz-eyebrow"><span>CHECK YOUR UNDERSTANDING</span><span>01 / 01</span></div><h3>现在，换你来试试看</h3><p className="quiz-question">{question.question}</p><div className="quiz-options">{question.options?.map((option,i) => <button key={option.value} disabled={submitted} className={`quiz-option ${selected === i ? 'chosen' : ''} ${submitted && question.answer?.includes(option.value) ? 'correct' : ''} ${submitted && selected === i && !question.answer?.includes(option.value) ? 'incorrect' : ''}`} onClick={() => setSelected(i)}><span>{String.fromCharCode(65+i)}</span>{option.label}{submitted && question.answer?.includes(option.value) && <Check size={18}/>}</button>)}</div>{submitted ? <div className={`quiz-feedback ${question.answer?.includes(String(selected)) ? 'success' : 'retry'}`}><strong>{question.answer?.includes(String(selected)) ? '理解到位了！' : '再想一想，关键在这里'}</strong><p>{question.analysis}</p><button onClick={() => {setSubmitted(false);setSelected(null);}}>再练一次<RotateCcw size={14}/></button></div> : <button className="primary-btn quiz-submit" disabled={selected === null} onClick={submitQuiz}>确认我的答案<ArrowRight size={16}/></button>}</div>}
              <div className="problem-strip"><span>本题</span><p>{lesson.question}</p></div>
            </div>

            <aside className={`tutor-card ${mobileTutorOpen ? 'mobile-open' : ''}`}><button className="mobile-tutor-close" aria-label="收起分步讲解" onClick={() => setMobileTutorOpen(false)}><ChevronDown size={18}/><span>收起讲解</span></button><div className="tutor-header"><div className="tutor-avatar"><Mark small/></div><div><h3>知了老师<span className="tutor-online"/></h3><p>慢慢来，我们一起想明白</p></div><span className="curated-label">精选讲解</span></div><div className="tutor-content"><div className="step-caption"><span>STEP {String(step+1).padStart(2,'0')}</span><small>{step+1} / 4</small></div><div className="step-track">{lesson.steps.map((s,i) => <button aria-label={`第${i+1}步：${s.title}`} key={s.title} className={i <= step ? 'filled' : ''} onClick={() => goStep(i)}/>)}</div><h3 className="tutor-step-title">{current.title}</h3><p className="tutor-explanation">{current.text}</p><div className="focus-box"><Lightbulb size={17}/><p>{current.focus}</p></div><div className="think-box"><div><Sparkles size={14}/>先想一想</div><p>{current.question}</p>{reveal ? <div className="hint-answer">{current.answer}</div> : <button onClick={() => setReveal(true)}>看一点提示<ChevronDown size={13}/></button>}</div><div className="step-navigation"><button aria-label="上一步" disabled={step === 0} onClick={() => goStep(step-1)}><ChevronLeft size={17}/></button><button className="primary-btn" onClick={() => {if (step < 3) goStep(step+1);else { setMode('quiz'); setMobileTutorOpen(false); }}}>{step < 3 ? '明白了，下一步' : '我来练一道'}<ArrowRight size={16}/></button><button className={`voice-btn ${speaking ? 'speaking' : ''}`} aria-label={speaking ? '停止朗读' : '朗读本步'} title="使用浏览器语音朗读本步" onClick={narrate}><Volume2 size={17}/></button></div><div className="tutor-divider"/><div className="ask-label"><MessageCircle size={15}/>还想问一问？<span>样题问答</span></div><div className="prompt-list">{lesson.prompts.map(p => <button key={p.question} onClick={() => ask(p.question)}>{p.question}<MoveUpRight size={13}/></button>)}</div>{chat.length > 0 && <div className="chat-thread" ref={chatRef}>{chat.map((m,i) => <div key={i} className={`chat-message ${m.role}`}>{m.role === 'tutor' && <span>知了</span>}<p>{m.text}</p></div>)}</div>}<form className="chat-form" onSubmit={e => {e.preventDefault();ask(input);}}><input aria-label="关于样题的问题" value={input} onChange={e => setInput(e.target.value)} placeholder="这一步，我还不太懂…"/><button aria-label="发送问题" disabled={!input.trim()}><Send size={15}/></button></form><div className="chat-footnote">精选问答演示 · 尚未接入自由对话模型</div></div></aside>
          </section>
          <section className="takeaway-row"><div className="takeaway-icon"><Compass size={21}/></div><div><span>带走一个小发现</span><p>{lesson.takeaway}</p></div><button onClick={exportCourse} title="下载课程 JSON"><ArrowDownToLine size={16}/><span>课程数据</span></button></section>
          <footer className="page-footer"><span>知了学习实验室 <i/> 每一种好奇，都有回响。</span><button onClick={() => setModal('about')}>OpenMAIC 二开预览 · 了解本版能力<MoveUpRight size={12}/></button></footer>
        </> : <section className="collection-page"><button className="back-link" onClick={() => navigate('learn')}><ArrowLeft size={16}/>返回学习空间</button><h1>{navigation === 'saved' ? '留住让你恍然大悟的瞬间。' : '每一步探索，都算数。'}</h1><p>{navigation === 'saved' ? '收藏的样题保存在这台设备，随时回来再看一遍。' : '这里记录这台设备上的学科探索与练习结果。'}</p>{navigation === 'saved' ? <div className="collection-grid">{lessons.filter(l => saved[l.id]).map(l => {const I = icons[l.id];return <button key={l.id} onClick={() => choose(l.id)}><I size={30} color={l.color}/><span>{l.name} · {l.grade}</span><h3>{l.title}</h3><p>{l.subtitle}</p><ArrowRight size={18}/></button>;})}{!Object.values(saved).some(Boolean) && <div className="empty-state"><Bookmark size={36}/><h3>给喜欢的讲解，留个书签</h3><p>点击题目右上角的收藏按钮，就能在这里找到它。</p><button className="primary-btn" onClick={() => navigate('learn')}>去看看样题<ArrowRight size={16}/></button></div>}</div> : <><div className="stats-row"><div><strong>{visited.length}<span>/ 8</span></strong><p>探索学科</p></div><div><strong>{attempts.length}</strong><p>练习次数</p></div><div><strong>{progressCount}</strong><p>已答对样题</p></div></div><div className="history-list">{attempts.length ? [...attempts].reverse().map((a,i) => <button key={i} onClick={() => choose(a.subject)}><span className={a.correct ? 'attempt-correct' : 'attempt-retry'}>{a.correct ? <Check size={17}/> : <RotateCcw size={17}/>}</span><div><strong>{lessons.find(l => l.id === a.subject)?.title}</strong><p>{a.correct ? '巩固练习答对了' : '继续理解，会有收获'}</p></div><time>{a.date}</time><ChevronRight size={16}/></button>) : <div className="empty-state"><History size={36}/><h3>从一道题开始</h3><p>完成一次巩固练习，这里就会记录你的进步。</p></div>}</div></>}</section>}
      </div>
    </main>

    {navigation === 'learn' && mode !== 'quiz' && <div className="mobile-coach-bar"><button onClick={() => setMobileTutorOpen(!mobileTutorOpen)}><Mark small/><span><small>知了老师 · {step+1} / 4</small><strong>{current.title}</strong></span><ChevronRight size={16}/></button><button className={speaking ? 'active' : ''} aria-label={speaking ? '停止手机讲解朗读' : '朗读当前讲解'} onClick={narrate}><Volume2 size={20}/></button></div>}
    {mobileTutorOpen && <button className="mobile-tutor-backdrop" aria-label="关闭讲解面板" onClick={() => setMobileTutorOpen(false)}/>}
    <nav className="mobile-nav" aria-label="手机学习导航"><button className={navigation === 'learn' ? 'active' : ''} onClick={() => navigate('learn')}><LayoutGrid size={18}/>探索</button><button className={navigation === 'saved' ? 'active' : ''} onClick={() => navigate('saved')}><Bookmark size={18}/>收藏</button><button className={navigation === 'history' ? 'active' : ''} onClick={() => navigate('history')}><History size={18}/>足迹</button><button onClick={() => setModal('about')}><CircleHelp size={18}/>关于</button></nav>
    {modal && <div className="modal-overlay" onClick={e => {if (e.target === e.currentTarget) setModal(null);}}><section className={`modal ${modal === 'about' ? 'about-modal' : ''}`} role="dialog" aria-modal="true" aria-label={modal === 'upload' ? '带着我的题目来' : '关于知了学习实验室'}><button className="modal-close icon-btn" aria-label="关闭" onClick={() => setModal(null)}><X size={21}/></button>{modal === 'upload' ? <><div className="modal-symbol"><ImagePlus size={27}/></div><h2>带着问题来，带着理解走。</h2><p className="modal-description">先看看完整的学习方式，再逐步接入真实拍题能力。</p><input type="file" accept="image/png,image/jpeg,image/webp" hidden ref={inputRef} onChange={e => {upload(e.target.files?.[0]);e.target.value='';}}/><button className={`dropzone ${dragging ? 'dragging' : ''}`} onDragOver={e => {e.preventDefault();setDragging(true);}} onDragLeave={() => setDragging(false)} onDrop={e => {e.preventDefault();setDragging(false);upload(e.dataTransfer.files[0]);}} onClick={() => inputRef.current?.click()}>{image ? <><img src={image.url} alt="本地上传的题目预览"/><span>{image.name} · 点击重新选择</span></> : <><Upload size={32}/><strong>点击上传，或把题目图片拖到这里</strong><span>JPG、PNG、WebP · 最大 10 MB</span></>}</button><div className="upload-notice"><ShieldCheck size={18}/><p><strong>这版图片仅在本地预览，不上传。</strong>尚未接入 OCR 和任意题解答，图片不会触发自动讲解，也不会改变下方精选样题。</p></div><div className="modal-sample-label">先用一题，体验如何学明白</div><div className="upload-subjects">{lessons.map(l => {const I=icons[l.id];return <button key={l.id} onClick={() => {choose(l.id);setModal(null);}}><I size={16} style={{color:l.color}}/>{l.name}<ArrowRight size={13}/></button>;})}</div></> : <><div className="about-brand"><Mark/><h2>知了 · 学习实验室</h2></div><p className="modal-description">基于 OpenMAIC 的八科学生学习入口，先验证「讲解 × 互动 × 练习」的完整体验。</p><div className="capability-list"><div><Check size={18}/><p><strong>已经可以体验</strong>八科样题、分步讲解、3D旋转与参数互动、2D数学拆解、巩固练习、收藏和学习记录、浏览器语音。</p></div><div><Clock3 size={18}/><p><strong>下一阶段接入</strong>真实题目 OCR、自由 AI 对话、模型生成课堂、账号云端同步和视频产线。当前不提供这些在线服务。</p></div></div><div className="open-source-note"><h3>开源来源与二开范围</h3><p>保留 OpenMAIC 完整源码与 MIT 许可，新增 /learn 学生入口。使用其真实 DSL 场景、讲解动作、测验协议与结构校验；课堂生成与原编辑器保留在原项目。3D使用Three.js，2D使用JSXGraph。</p><a href="https://github.com/THU-MAIC/OpenMAIC" target="_blank" rel="noreferrer">OpenMAIC 官方项目<MoveUpRight size={13}/></a><a href="https://github.com/mrdoob/three.js" target="_blank" rel="noreferrer">Three.js<MoveUpRight size={13}/></a><a href="https://github.com/jsxgraph/jsxgraph" target="_blank" rel="noreferrer">JSXGraph<MoveUpRight size={13}/></a></div><p className="about-small">样题为演示内容，知识解释与模型均为示意。学习记录仅存储在当前浏览器；可通过清除本站数据重置。</p><button className="primary-btn about-start" onClick={() => setModal(null)}>开始探索<ArrowRight size={16}/></button></>}</section></div>}
    {toast && <div role="status" className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}
