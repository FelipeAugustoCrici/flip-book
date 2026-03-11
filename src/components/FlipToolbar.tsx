import React, { useEffect, useState } from 'react';
import type { FlipbookHandle, Chapter } from './FlipBook';
import './FlipToolbar.css';

type Props = {
  flipRef: React.RefObject<FlipbookHandle>;
  activitiesOpen?: boolean;
  onCloseActivities?: () => void;
  className?: string;
  style?: React.CSSProperties;
};

const FlipToolbar: React.FC<Props> = ({ flipRef, activitiesOpen, onCloseActivities, className, style }) => {
  const [current, setCurrent] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [chapters, setChapters] = useState<Chapter[] | null>(null);
  const [chaptersLoadedFor, setChaptersLoadedFor] = useState<number>(0);

  useEffect(() => {
    const inst = flipRef.current?.getInstance?.();

    const refresh = () => {
      const idx = flipRef.current?.getCurrentPage?.();
      const tot = flipRef.current?.getTotalPages?.();
      const z = flipRef.current?.getZoom?.();
      if (typeof idx === 'number') setCurrent(idx);
      if (typeof tot === 'number') setTotal(tot);
      if (typeof z === 'number') setZoom(z);
    };

    refresh();

    let detach: (() => void) | undefined;
    if (inst && typeof inst.on === 'function') {
      const handler = () => refresh();
      try {
        inst.on('flip', handler);
        detach = () => { try { inst.off?.('flip', handler); } catch { /* noop */ } };
      } catch {
        // sem eventos
      }
    }

    const poll = window.setInterval(() => {
      const tot = flipRef.current?.getTotalPages?.() ?? 0;
      const idx = flipRef.current?.getCurrentPage?.();
      const z = flipRef.current?.getZoom?.();
      setTotal((prev) => (tot >= 0 && tot !== prev ? tot : prev));
      if (typeof idx === 'number') {
        setCurrent((prev) => (idx !== prev ? idx : prev));
      }
      if (typeof z === 'number') {
        setZoom((prev) => (z !== prev ? z : prev));
      }
    }, 200);

    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);

    return () => {
      if (detach) detach();
      window.removeEventListener('focus', onFocus);
      window.clearInterval(poll);
    };
  }, [flipRef, activitiesOpen]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const t = flipRef.current?.getTotalPages?.() ?? 0;
        if (t <= 0) return;
        if (chaptersLoadedFor === t && chapters !== null) return;
        if (typeof flipRef.current?.getChapters === 'function') {
          const list = await flipRef.current.getChapters();
          if (!cancelled) {
            setChapters(list && list.length ? list : []);
            setChaptersLoadedFor(t);
          }
        } else {
          if (!cancelled) {
            setChapters([]);
            setChaptersLoadedFor(t);
          }
        }
      } catch {
        if (!cancelled) setChapters([]);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [flipRef, total]);

  const goFirst = () => flipRef.current?.flipTo(0);
  const goPrev = () => flipRef.current?.flipPrev();
  const goNext = () => flipRef.current?.flipNext();
  const goLast = () => {
    const t = flipRef.current?.getTotalPages() ?? 0;
    if (t > 0) flipRef.current?.flipTo(t - 1);
  };

  const handleGoTo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = String(fd.get('page') ?? '').trim();
    const num = Number(raw);
    const t = flipRef.current?.getTotalPages() ?? 0;
    if (!Number.isFinite(num)) return;
    const idx = Math.max(1, Math.min(t, Math.floor(num))) - 1;
    flipRef.current?.flipTo(idx);
  };

  const canPrev = total > 0 && current > 0;
  const canNext = total > 0 && current < total - 1;

  const doZoomOut = () => flipRef.current?.zoomOut?.();
  const doZoomIn = () => flipRef.current?.zoomIn?.();
  const doZoomReset = () => flipRef.current?.resetZoom?.();

  return (
    <div className={["ft-root", className].filter(Boolean).join(' ')} style={{ ...style }}>
      <div className="ft-group">
        <button className="ft-btn" onClick={goFirst} disabled={!canPrev} title="Primeira página">« Primeiro</button>
        <button className="ft-btn" onClick={goPrev} disabled={!canPrev} title="Página anterior">‹ Anterior</button>
        <button className="ft-btn" onClick={goNext} disabled={!canNext} title="Próxima página">Próxima ›</button>
        <button className="ft-btn" onClick={goLast} disabled={!canNext} title="Última página">Último »</button>
      </div>
      {Array.isArray(chapters) && chapters.length > 0 && (
        <div className="ft-group" style={{ minWidth: 240 }}>
          <label className="ft-label" htmlFor="chapter-select">Capítulos:</label>
          <select
            id="chapter-select"
            className="ft-input"
            onChange={(e) => {
              const idx = Number(e.target.value);
              if (Number.isFinite(idx)) flipRef.current?.flipTo(idx);
            }}
            defaultValue=""
          >
            <option value="" disabled>Escolha…</option>
            {chapters.map((c, i) => (
              <option key={i} value={c.pageIndex}>
                {`${'  '.repeat(Math.max(0, c.level))}${c.title}`}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="ft-page">
        Página {total ? current + 1 : 0} de {total}
      </div>
      <div className="ft-group" aria-label="Controles de zoom">
        <button className="ft-btn" onClick={doZoomOut} title="Diminuir zoom">−</button>
        <button className="ft-btn" onClick={doZoomReset} title="Resetar zoom para 100%">{Math.round(zoom * 100)}%</button>
        <button className="ft-btn" onClick={doZoomIn} title="Aumentar zoom">+</button>
      </div>
      <form className="ft-goto" onSubmit={handleGoTo}>
        <label htmlFor="page" className="ft-label">Ir para:</label>
        <input
          id="page"
          name="page"
          className="ft-input"
          type="number"
          min={1}
          max={Math.max(1, total)}
          defaultValue={total ? current + 1 : 1}
        />
        <button className="ft-btn" type="submit">Ir</button>
      </form>
      {activitiesOpen && (
        <button className="ft-btn ft-quiet" onClick={onCloseActivities}>Fechar atividades</button>
      )}
    </div>
  );
};

export default FlipToolbar;
