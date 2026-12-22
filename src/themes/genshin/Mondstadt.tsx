import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useT } from '../../i18n';
import type { Action, createTown } from './mondstadt/engine';

type Town = ReturnType<typeof createTown>;

const motion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)');
function subscribe(notify: () => void) {
  if (!motion) return () => {};
  motion.addEventListener('change', notify);
  return () => motion.removeEventListener('change', notify);
}

export function Mondstadt({ path }: { path: string }) {
  // Remount with a fresh canvas after releasing a WebGL context.
  const reduced = useSyncExternalStore(subscribe, () => !motion || motion.matches);
  return !reduced && window.WebGL2RenderingContext ? <Scene path={path} /> : null;
}

function Scene({ path }: { path: string }) {
  const { t } = useT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const engine = useRef<Town>(undefined);
  const view = useRef({ path, home: path === '/' });
  const [ready, setReady] = useState(false);
  const [lit, setLit] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    view.current.path = path;
    view.current.home = path === '/';
  }, [path]);

  useEffect(() => {
    const target = canvas.current;
    const panel = controls.current;
    if (!target || !panel) return;
    let disposed = false;
    function stop() {
      engine.current?.dispose();
      engine.current = undefined;
    }
    function lost() {
      setReady(false);
      stop();
    }
    target.addEventListener('webglcontextlost', lost);
    import('./mondstadt/engine')
      .then(({ createTown }) => {
        if (disposed) return;
        engine.current = createTown(target, panel, view.current);
        setReady(!!engine.current);
      })
      .catch(() => {
        /* Keep the illustrated fallback on unsupported devices. */
      });
    return () => {
      disposed = true;
      target.removeEventListener('webglcontextlost', lost);
      stop();
    };
  }, []);

  function activate(action: Action) {
    setLit(!!engine.current?.activate(action));
    if (action === 'wave') setBurst((n) => n + 1);
  }

  return (
    <div className={ready ? 'mondstadt live' : 'mondstadt'}>
      <div className="mond-moon" />
      <canvas ref={canvas} aria-hidden />
      <div className="mond-motes" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 43) % 99) + '%',
              top: 54 + ((i * 19) % 51) + '%',
              animationDelay: -i * 0.71 + 's',
            }}
          />
        ))}
      </div>
      <div ref={controls} hidden={!ready || path !== '/'}>
        {(['wave', 'wind', 'windLeft', 'light'] as const).map((id) => {
          const action = id === 'windLeft' ? 'wind' : id;
          return (
            <button
              key={id}
              data-action={id}
              type="button"
              title={t('home.' + action)}
              aria-label={t('home.' + action)}
              aria-pressed={action === 'light' ? lit : undefined}
              onClick={() => activate(action)}
            >
              {action === 'wave' && burst > 0 && (
                <span key={burst} className="mond-burst" aria-hidden onAnimationEnd={() => setBurst(0)}>
                  ✦
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
