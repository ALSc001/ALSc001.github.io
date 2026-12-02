import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { steps } from '../../data/oceanscope-guide';

const chapters = [
  { step: 0, name: ['认识这组数据', 'Meet the data'], question: ['我们在比较哪两张水面？', 'Which two surfaces are we comparing?'] },
  { step: 2, name: ['找到偏差', 'Find the difference'], question: ['这处波峰偏高还是偏低？', 'Is the reconstructed crest too high or too low?'] },
  { step: 4, name: ['读懂误差', 'Interpret the error'], question: ['这一点能代表整条波峰吗？', 'Does this one point represent the whole crest?'] },
  { step: 6, name: ['保存与复查', 'Save and revisit'], question: ['怎样让别人找到同一处波峰？', 'How can someone else find the same crest?'] },
];

export function ChapterDirectory({ lang, step, onSelect, branchLabel, children }) {
  const index = lang === 'zh' ? 0 : 1;
  const title = index === 0 ? '讲解目录' : 'Chapter guide';
  const active = chapters.findLast(chapter => chapter.step <= step);
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  return (
    <nav className="os-directory" aria-label={title} data-open={open}>
      <h3>{title}</h3>
      <button ref={toggle} type="button" className="os-directory-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title} · {branchLabel || active.name[index]} <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div className="os-directory-list">
        {chapters.map(chapter => {
          const current = !branchLabel && active === chapter;
          const time = chapter.step === 0 ? 0 : steps[chapter.step].time;
          return <button key={chapter.step} type="button" aria-current={current ? 'step' : undefined}
            onClick={() => {
              onSelect(chapter.step);
              setOpen(false);
              if (toggle.current?.offsetWidth) toggle.current.focus({ preventScroll: true });
            }}>
            <small>{Math.floor(time / 60)}:{String(time % 60).padStart(2, '0')}</small>
            <span>{chapter.name[index]}</span>
            {current && <span className="os-chapter-question">{chapter.question[index]}</span>}
          </button>;
        })}
        {children}
      </div>
    </nav>
  );
}

export function FilmDirectory({ host, lang }) {
  const film = host.closest('main')?.querySelector('#ocean-workflow') || document.getElementById('ocean-workflow');
  const mount = film?.querySelector('[data-ocean-film-directory]');
  const video = film?.querySelector('video');
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!video) return;
    const sync = () => setStep(Math.max(0, steps.findLastIndex(s => s.time <= video.currentTime + 0.04)));
    sync();
    video.addEventListener('timeupdate', sync);
    video.addEventListener('seeked', sync);
    return () => {
      video.removeEventListener('timeupdate', sync);
      video.removeEventListener('seeked', sync);
    };
  }, [video]);
  if (!mount || !video) return null;
  return createPortal(<ChapterDirectory lang={lang} step={step}
    onSelect={next => film.querySelectorAll('.chapter-steps [data-time]')[next]?.click()} />, mount);
}
