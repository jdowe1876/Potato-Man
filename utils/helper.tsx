// tslint:disable
/* eslint-disable */
import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MutableRefObject,
  type RefObject,
} from 'react';

/**  --- Overlay component ---
 * A full-screen UI overlay component used to display game states
 * such as Start Menus, Pause Screens, Game Over, and Victory screens.
 * It renders a semi-transparent background with a title, optional description,
 * and a primary action button.
 */

export type OverlayTone = 'neutral' | 'danger' | 'victory';

export interface OverlayProps {
  title: string;
  description?: string;
  actionLabel: string;
  onAction: () => void;
  icon?: React.ReactNode;
  tone?: OverlayTone;
  autoFocus?: boolean;
  children?: React.ReactNode;
}

const TONE_CLASS: Record<OverlayTone, string> = {
  neutral: 'bg-black/70',
  danger: 'bg-red-900/80',
  victory: 'bg-emerald-900/80',
};

const BUTTON_CLASS: Record<OverlayTone, string> = {
  neutral: 'hover:bg-yellow-400',
  danger: 'hover:bg-red-400',
  victory: 'hover:bg-emerald-400',
};

/**
 * @param title - The main, large heading text to display (e.g., "GAME OVER").
 * @param description - Optional subtitle text to display below the title (e.g., "Final Score: 42").
 * @param actionLabel - The text to display inside the primary action button (e.g., "PLAY AGAIN").
 * @param onAction - Callback function executed when the user clicks the primary action button.
 * @param icon - Optional React node (like a Lucide icon) rendered inside the action button next to the label.
 * @param tone - The visual theme of the overlay which dictates background and hover colors. Defaults to 'neutral'. ('neutral' | 'danger' | 'victory')
 */
/** Focuses the referenced element on mount to ensure Enter works. */
export function useAutoFocus<T extends HTMLElement>(enabled = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    // Only focus if enabled is true
    if (enabled && ref.current) {
      ref.current.focus();
    }
  }, [enabled]);
  return ref;
}

function isVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const style = window.getComputedStyle(el);
  return (
    style.visibility !== 'hidden' &&
    style.display !== 'none' &&
    !el.closest('[inert]')
  );
}

function getActiveTvScope(): HTMLElement | null {
  const scopes = Array.from(
    document.querySelectorAll<HTMLElement>('[data-tv-scope]'),
  ).filter(isVisible);
  return scopes.length ? scopes[scopes.length - 1] : null;
}

/**
 * Auto-focuses the primary action button inside an overlay on mount and enables
 * D-pad arrow key focus navigation across focusable controls while cooperating
 * with `tv.tsx` (`useTvFocusRover`, `useTvModalStack`, and `TvScrollArea`).
 */
export function useOverlayFocusNavigation(
  containerRef: RefObject<HTMLElement>,
  autoFocus = true,
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (autoFocus && container) {
      const activeScope = getActiveTvScope();
      const isBlockedByExternalScope =
        activeScope != null &&
        !container.contains(activeScope) &&
        !activeScope.contains(container);
      const active = document.activeElement;
      const alreadyFocusedInside =
        active instanceof HTMLElement &&
        active !== document.body &&
        container.contains(active);
      if (!isBlockedByExternalScope && !alreadyFocusedInside) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [data-tv-focusable]',
          ),
        );
        const target =
          container.querySelector<HTMLElement>(
            '[data-testid="start-button"]',
          ) ??
          focusables.find(isVisible) ??
          focusables[0];
        target?.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const currentContainer = containerRef.current;
      if (!currentContainer) return;
      const isDown = e.key === 'ArrowDown' || e.code === 'ArrowDown';
      const isUp = e.key === 'ArrowUp' || e.code === 'ArrowUp';
      const isRight = e.key === 'ArrowRight' || e.code === 'ArrowRight';
      const isLeft = e.key === 'ArrowLeft' || e.code === 'ArrowLeft';
      if (!isDown && !isUp && !isRight && !isLeft) return;

      const activeScope = getActiveTvScope();
      if (
        activeScope != null &&
        !currentContainer.contains(activeScope) &&
        !activeScope.contains(currentContainer)
      ) {
        return;
      }
      const active = document.activeElement;
      if (
        active &&
        active !== document.body &&
        !(active instanceof HTMLCanvasElement) &&
        !currentContainer.contains(active)
      ) {
        return;
      }

      const scopeRoot =
        activeScope != null && currentContainer.contains(activeScope)
          ? activeScope
          : currentContainer;
      const items = Array.from(
        scopeRoot.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [data-tv-focusable]',
        ),
      ).filter(isVisible);
      if (!items.length) return;

      const isRtl =
        typeof window.getComputedStyle === 'function'
          ? window.getComputedStyle(scopeRoot).direction === 'rtl'
          : (document.documentElement?.dir || '').toLowerCase() === 'rtl';
      const isNext = isDown || (isRtl ? isLeft : isRight);
      const index = active instanceof HTMLElement ? items.indexOf(active) : -1;
      const step = isNext ? 1 : -1;
      const next =
        index < 0
          ? items[0]
          : items[(index + step + items.length) % items.length];
      e.preventDefault();
      next.focus();
      next.scrollIntoView({block: 'nearest'});
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, autoFocus]);
}

/**
 * Opens the referenced `<dialog>` element as a top-layer modal (`showModal()`)
 * and keeps it open while mounted.
 *
 * Sets `closedby="none"` (Chrome 134+, including Android TV WebView) so the
 * browser's `CloseWatcher` does not consume `Escape` / Android TV Back keys or
 * close the dialog on `START` screens, while keeping `cancel` / `close`
 * fallback listeners for engines without `closedby`.
 */
export function useModalDialog(dialogRef: RefObject<HTMLDialogElement>): void {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let mounted = true;
    dialog.setAttribute('closedby', 'none');
    const openModal = () => {
      if (!mounted || !dialog.isConnected) return;
      if (typeof dialog.showModal === 'function') {
        const isNativeModal =
          typeof dialog.matches === 'function' && dialog.matches(':modal');
        if (dialog.open && !isNativeModal) {
          dialog.removeAttribute('open');
        }
        if (!dialog.open) {
          try {
            dialog.showModal();
          } catch {
            dialog.setAttribute('open', '');
          }
        }
      } else if (!dialog.open) {
        dialog.setAttribute('open', '');
      }
    };
    const handleCancel = (e: Event) => {
      e.preventDefault();
    };
    const handleClose = () => {
      if (mounted && dialog.isConnected && !dialog.open) {
        openModal();
      }
    };
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    openModal();
    return () => {
      mounted = false;
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      if (dialog.open) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
        }
      }
    };
  }, [dialogRef]);
}

/**
 * Full-screen terminal state modal (Start Menu, Pause Screen, Game Over, Victory).
 *
 * Renders a native `<dialog>` opened via `showModal()` in the browser top layer
 * so background canvas and HUD elements are automatically marked `inert`.
 * Because `showModal()` places `<dialog>` in the top layer above all CSS
 * `z-index` stacking contexts, pass any secondary buttons or panels (such as a
 * "Quit to Menu" or "How to Play" button) as `children` inside `<Overlay>`—or
 * use `MenuOverlay`—rather than rendering sibling `z-index` elements outside it.
 */
export function Overlay({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  tone = 'neutral',
  autoFocus = true,
  children,
}: OverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useModalDialog(dialogRef);
  useOverlayFocusNavigation(dialogRef, autoFocus);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      data-overlay-container=""
      data-playground-modal="true"
      className={`fixed inset-0 z-50 m-0 p-0 max-w-none max-h-none w-full h-full border-0 text-inherit backdrop:bg-transparent ${TONE_CLASS[tone]} overflow-y-auto touch-auto`}>
      <div className="min-h-full flex flex-col items-center p-4">
        <div className="m-auto flex flex-col items-center w-full max-w-md">
          <h1
            id={titleId}
            className="text-3xl md:text-5xl font-black mb-4 text-yellow-400 text-center">
            {title}
          </h1>
          {description && (
            <p className="text-lg md:text-2xl mb-8 text-center">
              {description}
            </p>
          )}
          <button
            autoFocus={autoFocus}
            onClick={onAction}
            data-testid="start-button"
            className={`bg-white text-black px-6 md:px-8 py-2 md:py-3 rounded-full font-bold text-lg md:text-xl transition-colors flex items-center gap-2 ${BUTTON_CLASS[tone]}`}>
            {icon}
            {actionLabel}
          </button>
          {children}
        </div>
      </div>
    </dialog>
  );
}

export interface MenuOverlayProps {
  children: React.ReactNode;
  tone?: OverlayTone;
  zIndex?: number;
  autoFocus?: boolean;
  /** Classes of the backdrop. Defaults to the dim of `tone`. */
  backdropClassName?: string;
  /**
   * `card` centres the children in a narrow column. `fill` gives them the
   * whole overlay to lay out themselves.
   */
  layout?: 'card' | 'fill';
}

/**
 * A highly resilient menu wrapper that statically decouples scrolling from flexbox alignment.
 * It strictly avoids the clipping bug on mobile by preventing flex justify-center from being assigned
 * to the overflow-y-auto boundary. Plugs seamlessly into the AI's generation workflows.
 * The inner children should provide their own box styling (e.g., w-full max-w-md bg-slate-900 rounded).
 *
 * Kept as a `zIndex`-positioned `<div role="dialog" aria-modal="true" data-playground-modal="true">`
 * (backed by the host modal containment runtime) rather than a top-layer `showModal()` `<dialog>`,
 * so custom settings panels, confirmation `div`s, or toasts with a higher `zIndex` can still stack
 * above `MenuOverlay` without being trapped underneath the browser top layer.
 */
export function MenuOverlay({
  children,
  tone = 'neutral',
  zIndex = 40,
  autoFocus = true,
  backdropClassName,
  layout = 'card',
}: MenuOverlayProps): React.ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackTitleId = useId();
  const [titleId, setTitleId] = useState<string | undefined>(undefined);
  useOverlayFocusNavigation(containerRef, autoFocus);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const heading = container.querySelector<HTMLElement>(
      'h1, h2, h3, [role="heading"]',
    );
    if (heading && heading.textContent?.trim()) {
      if (!heading.id) {
        heading.id = fallbackTitleId;
      }
      setTitleId(heading.id);
    } else {
      setTitleId(undefined);
    }
  }, [children, fallbackTitleId]);

  useLayoutEffect(() => {
    const previousActive =
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body
        ? document.activeElement
        : null;
    return () => {
      if (previousActive && previousActive.isConnected) {
        previousActive.focus();
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-label={titleId ? undefined : 'Game menu'}
      data-overlay-container=""
      data-playground-modal="true"
      className={`absolute inset-0 ${backdropClassName ?? TONE_CLASS[tone]} overflow-y-auto touch-auto`}
      style={{zIndex}}>
      {layout === 'fill' ? (
        <div className="min-h-full w-full flex flex-col">{children}</div>
      ) : (
        <div className="min-h-full flex flex-col items-center p-4">
          <div className="m-auto w-full max-w-md flex flex-col items-center">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}

/** Actions that can be triggered by the user. */
export type InputAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'confirm'
  | 'cancel'
  | 'tap';

/** Represents the state of the pointer (mouse or touch). */
export interface PointerState {
  /** The X coordinate of the pointer. */
  x: number;
  /** The Y coordinate of the pointer. */
  y: number;
  /** Whether the pointer is currently pressed down. */
  down: boolean;
}

/** A snapshot of the input state at a specific frame. */
export interface InputSnapshot {
  /** Map of actions to their active state. */
  actions: Record<InputAction, boolean>;
  /** The current state of the pointer. */
  pointer: PointerState;
}

interface LogicalSize {
  width: number;
  height: number;
}

interface AndroidTvWindow extends Window {
  /** Injected by Android TV WebView when the host handles the Back key. */
  canHandleBackKey?: boolean;
}

const ACTION_KEYS: Record<string, InputAction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
  a: 'left',
  A: 'left',
  KeyA: 'left',
  d: 'right',
  D: 'right',
  KeyD: 'right',
  w: 'up',
  W: 'up',
  KeyW: 'up',
  s: 'down',
  S: 'down',
  KeyS: 'down',
  Enter: 'confirm',
  ' ': 'confirm',
  Space: 'confirm',
  Escape: 'cancel',
};

/**
 * Initializes all input actions to a default 'false' state.
 */
const createEmptyActions = (): Record<InputAction, boolean> => ({
  left: false,
  right: false,
  up: false,
  down: false,
  confirm: false,
  cancel: false,
  tap: false,
});

/**
 * Calculates the pointer's logical X/Y coordinates on the canvas.
 */
const getPointerPosition = (
  event: PointerEvent,
  canvas: HTMLCanvasElement,
  logicalSize?: LogicalSize,
): {x: number; y: number} => {
  const rect = canvas.getBoundingClientRect();
  const width = logicalSize?.width ?? rect.width;
  const height = logicalSize?.height ?? rect.height;
  const x = (event.clientX - rect.left) * (width / rect.width);
  const y = (event.clientY - rect.top) * (height / rect.height);
  return {x, y};
};

/**
 * Hook to capture and manage user input (keyboard and pointer).
 * @param canvasRef Reference to the game canvas element.
 * @param enabled Whether input capture is enabled.
 * @param logicalSize Optional logical size of the canvas for coordinate scaling.
 * @returns A mutable ref containing the current input snapshot.
 */
export const useInput = (
  canvasRef: RefObject<HTMLCanvasElement>,
  enabled = true,
  logicalSize?: LogicalSize,
): MutableRefObject<InputSnapshot> => {
  const inputRef = useRef<InputSnapshot>({
    actions: createEmptyActions(),
    pointer: {x: 0, y: 0, down: false},
  });

  useEffect(() => {
    if (!enabled) {
      inputRef.current.actions = createEmptyActions();
      inputRef.current.pointer = {x: 0, y: 0, down: false};
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      const action = ACTION_KEYS[event.key] ?? ACTION_KEYS[event.code];
      if (!action) return;
      const isArrowOrSpace =
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(
          event.key,
        ) ||
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(
          event.code,
        );
      const isEscapeWithHandshake =
        (event.key === 'Escape' || event.code === 'Escape') &&
        Boolean((window as AndroidTvWindow).canHandleBackKey);
      if (isEscapeWithHandshake) {
        event.preventDefault();
      } else if (isArrowOrSpace) {
        const active = document.activeElement;
        const isUiControlFocused =
          active instanceof HTMLElement &&
          active.matches(
            'button:not([disabled]), [data-tv-focusable], input, select, textarea',
          );
        const hasVisibleOverlayOrModal = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[data-overlay-container], [data-tv-scope]',
          ),
        ).some(isVisible);
        if (!isUiControlFocused && !hasVisibleOverlayOrModal) {
          event.preventDefault();
        }
      }
      inputRef.current.actions[action] = true;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const action = ACTION_KEYS[event.key] ?? ACTION_KEYS[event.code];
      if (!action) return;
      inputRef.current.actions[action] = false;
    };

    const canvas = canvasRef.current;
    const handlePointerDown = (event: PointerEvent) => {
      if (!canvas) return;
      try {
        if (
          canvas.isConnected &&
          typeof canvas.setPointerCapture === 'function'
        ) {
          canvas.setPointerCapture(event.pointerId);
        }
      } catch {
        // Ignore InvalidStateError from synthetic or stale pointerIds.
      }
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: true,
      };
      inputRef.current.actions.tap = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!canvas) return;
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: inputRef.current.pointer.down,
      };
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!canvas) return;
      try {
        if (
          typeof canvas.releasePointerCapture === 'function' &&
          canvas.hasPointerCapture(event.pointerId)
        ) {
          canvas.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore InvalidStateError when pointer capture was already lost.
      }
      inputRef.current.pointer = {
        ...getPointerPosition(event, canvas, logicalSize),
        down: false,
      };
      inputRef.current.actions.tap = false;
    };

    const handleBlur = () => {
      inputRef.current.actions = createEmptyActions();
      if (inputRef.current.pointer) {
        inputRef.current.pointer.down = false;
      }
      inputRef.current.actions.tap = false;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        handleBlur();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (canvas) {
      canvas.addEventListener('pointerdown', handlePointerDown);
      canvas.addEventListener('pointermove', handlePointerMove);
      canvas.addEventListener('pointerup', handlePointerUp);
      canvas.addEventListener('pointercancel', handlePointerUp);
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (canvas) {
        canvas.removeEventListener('pointerdown', handlePointerDown);
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerup', handlePointerUp);
        canvas.removeEventListener('pointercancel', handlePointerUp);
      }
    };
  }, [canvasRef, enabled]);

  return inputRef;
};

/**
 * audio.ts — procedural sound effects via the Web Audio API.
 *
 * No asset files, no network: every sound is synthesized on the fly. Import the
 * shared `gameAudio` singleton, insert required SFX methods, and call them:
 *
 *   import { gameAudio } from './utils/helper';
 *
 *   // After inserting playArcadeLaser:
 *   gameAudio.playArcadeLaser();         // on shoot
 *
 * Autoplay: browsers block audio until the first user gesture. This module
 * unlocks itself on the first pointer/key/touch event, and every play call also
 * resumes the context — so it is safe to call any method at any time; calls made
 * before the first interaction simply no-op instead of throwing.
 *
 * Volume & mute are global (master): gameAudio.setVolume(0.4),
 * gameAudio.toggleMute().
 */

interface Beat {
  ctx: AudioContext;
  out: GainNode;
  now: number;
}

const UNLOCK_EVENTS = [
  'pointerdown',
  'touchstart',
  'touchend',
  'mousedown',
  'click',
  'keydown',
] as const;

function isResumableAudioState(state: AudioContextState): boolean {
  return state !== 'running' && state !== 'closed';
}

function isInterruptedAudioState(state: AudioContextState): boolean {
  // iOS Safari emits 'interrupted' on background/calls, omitted from lib.dom.d.ts.
  return (state as string) === 'interrupted';
}

function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}

function ensurePlaybackAudioSession(): void {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as Navigator & {audioSession?: {type?: string}};
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore when audioSession is unsupported or restricted.
  }
}

function kickstartSilentAudio(ctx: AudioContext): void {
  try {
    const silent = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore silent unlock kickstart errors.
  }
}

class GameAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxMaster: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private muted = false; // SFX muted
  private volume = 0.4; // soft master SFX volume, 0..1
  private unlockCleanup: (() => void) | null = null;
  private suspendedByHidden = false;
  private noiseBufferCache: AudioBuffer | null = null;
  private rattleCleanup: (() => void) | null = null;
  private rattleSafetyTimer: number | null = null;
  private rattleDuckGain: GainNode | null = null;
  private rattleDucked = false;
  private doorCreakCleanup: (() => void) | null = null;
  private muteListeners = new Set<(muted: boolean) => void>();

  constructor() {
    if (
      typeof window !== 'undefined' &&
      typeof window.addEventListener === 'function'
    ) {
      window.addEventListener('playground-mute', (e: Event) => {
        const customEvent = e as CustomEvent<{muted?: boolean}>;
        if (typeof customEvent.detail?.muted === 'boolean') {
          this.setMuted(customEvent.detail.muted);
        }
      });
      // Proactively attach capture-phase unlock so the VERY FIRST gesture on iPad Safari
      // creates & unlocks the SFX AudioContext synchronously (even before any SFX call).
      this.attachUnlock();
    }
    if (
      typeof document !== 'undefined' &&
      typeof document.addEventListener === 'function'
    ) {
      document.addEventListener('visibilitychange', () =>
        this.handleVisibilityChange(),
      );
    }
    if (
      typeof window !== 'undefined' &&
      typeof window.addEventListener === 'function'
    ) {
      window.addEventListener('pagehide', () => {
        this.stopDizzyRattle();
        this.stopBakeryDoorCreak();
        this.notifyMuteListeners(true);
        this.suspendedByHidden = !this.muted;
      });
      window.addEventListener('pageshow', () => {
        if (this.ctx && this.ctx.state === 'closed') {
          this.ctx = null;
          this.master = null;
          this.sfxMaster = null;
          this.compressor = null;
          this.noiseBufferCache = null;
          if (!this.muted) {
            this.attachUnlock();
          }
          return;
        }
        if (!this.muted && !isDocumentHidden()) {
          this.suspendedByHidden = false;
          if (!this.ctx || isResumableAudioState(this.ctx.state)) {
            this.attachUnlock();
          }
        }
      });
    }
  }

  private handleVisibilityChange(): void {
    if (!this.ctx) return;
    if (this.ctx.state === 'closed') {
      this.ctx = null;
      this.master = null;
      this.sfxMaster = null;
      this.compressor = null;
      this.noiseBufferCache = null;
      return;
    }
    if (document.hidden) {
      this.stopDizzyRattle();
      this.stopBakeryDoorCreak();
      this.notifyMuteListeners(true);
      if (this.ctx.state === 'running') {
        this.suspendedByHidden = true;
        this.suspendAndReconcile(this.ctx);
      } else if (!this.muted && isInterruptedAudioState(this.ctx.state)) {
        this.suspendedByHidden = true;
      }
      return;
    }
    const shouldResume =
      this.suspendedByHidden || isInterruptedAudioState(this.ctx.state);
    this.suspendedByHidden = false;
    if (shouldResume && isResumableAudioState(this.ctx.state) && !this.muted) {
      this.resumeWithUnlock(this.ctx);
    }
  }

  private suspendAndReconcile(ctx: AudioContext): void {
    if (!this.muted && isDocumentHidden()) {
      this.suspendedByHidden = true;
    }
    void ctx
      .suspend()
      .then(() => {
        if (
          this.ctx !== ctx ||
          !isResumableAudioState(ctx.state) ||
          this.muted
        ) {
          return;
        }
        if (isDocumentHidden()) {
          this.suspendedByHidden = true;
          return;
        }
        this.suspendedByHidden = false;
        this.resumeWithUnlock(ctx);
      })
      .catch(() => {
        // Ignore suspend() failures on closing or unsupported AudioContexts.
      });
  }

  private reconcilePostResume(
    ctx: AudioContext,
    onInvalid: () => void,
  ): boolean {
    if (this.ctx !== ctx || ctx.state === 'closed') {
      onInvalid();
      return false;
    }
    const isHidden = isDocumentHidden();
    if (this.muted || isHidden) {
      if (!this.muted && isHidden) {
        this.suspendedByHidden = true;
      }
      if (ctx.state === 'running') {
        this.suspendAndReconcile(ctx);
      }
      return false;
    }
    return true;
  }

  private resumeWithUnlock(ctx: AudioContext): void {
    if (
      this.ctx !== ctx ||
      ctx.state === 'closed' ||
      this.muted ||
      isDocumentHidden()
    ) {
      return;
    }
    if (isResumableAudioState(ctx.state)) {
      this.attachUnlock();
    }
    void ctx
      .resume()
      .then(() => {
        if (this.reconcilePostResume(ctx, () => this.unlockCleanup?.())) {
          if (ctx.state === 'running') {
            this.unlockCleanup?.();
          }
        }
      })
      .catch(() => {
        // Autoplay policy blocks AudioContext.resume() until a user gesture.
        if (this.ctx !== ctx || ctx.state === 'closed') {
          this.unlockCleanup?.();
        }
      });
  }

  // --- Context lifecycle -----------------------------------------------------

  /**
   * Lazily create the AudioContext + master gain on first use. Returns null when
   * Web Audio is unavailable (e.g. during SSR), in which case all play calls
   * become no-ops.
   */
  private ensure(): AudioContext | null {
    if (this.ctx && this.ctx.state !== 'closed') {
      if (
        !this.muted &&
        !isDocumentHidden() &&
        isResumableAudioState(this.ctx.state) &&
        !this.unlockCleanup
      ) {
        this.attachUnlock();
      }
      return this.ctx;
    }
    if (this.ctx && this.ctx.state === 'closed') {
      this.ctx.onstatechange = null;
      this.ctx = null;
      this.master = null;
      this.sfxMaster = null;
      this.compressor = null;
      this.noiseBufferCache = null;
      this.unlockCleanup?.();
    }
    if (typeof window === 'undefined') return null;

    const Ctor =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!Ctor) {
      console.warn('[audio] Web Audio API not supported');
      return null;
    }

    ensurePlaybackAudioSession();
    const ctx = new Ctor();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.sfxMaster = ctx.createGain();
    this.compressor = ctx.createDynamicsCompressor();
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    this.compressor.threshold.setValueAtTime(-8, now);
    this.compressor.knee.setValueAtTime(12, now);
    this.compressor.ratio.setValueAtTime(4, now);
    this.compressor.attack.setValueAtTime(0.004, now);
    this.compressor.release.setValueAtTime(0.12, now);
    this.master.gain.setValueAtTime(this.volume, now);
    this.sfxMaster.gain.setValueAtTime(this.muted ? 0 : 1, now);
    this.sfxMaster.connect(this.compressor);
    this.compressor.connect(this.master);
    this.master.connect(ctx.destination);
    ctx.onstatechange = () => {
      if (this.ctx !== ctx) return;
      const st = ctx.state;
      if (st === 'closed') {
        this.ctx = null;
        this.master = null;
        this.sfxMaster = null;
        this.compressor = null;
        this.noiseBufferCache = null;
        if (!this.muted && !isDocumentHidden()) {
          this.attachUnlock();
        }
      } else if (st !== 'running') {
        // iPad Safari can emit 'interrupted' or 'suspended' without visibilitychange.
        if (!this.muted && !isDocumentHidden()) {
          this.attachUnlock();
        }
      } else {
        const t = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
        if (this.master) {
          this.master.gain.cancelScheduledValues(t);
          this.master.gain.setValueAtTime(this.volume, t);
        }
        if (this.sfxMaster) {
          this.sfxMaster.gain.cancelScheduledValues(t);
          this.sfxMaster.gain.setValueAtTime(this.muted ? 0 : 1, t);
        }
        this.unlockCleanup?.();
      }
    };
    if (!this.muted && !isDocumentHidden()) {
      if (isResumableAudioState(ctx.state)) {
        this.attachUnlock();
      }
    } else if (ctx.state === 'running') {
      this.suspendAndReconcile(ctx);
    }
    return ctx;
  }

  /** Creates/resumes the context on the first user gesture (capture phase, iOS Safari safe). */
  private attachUnlock() {
    if (typeof window === 'undefined') {
      return;
    }
    if (this.unlockCleanup) {
      return;
    }
    const cleanup = () => {
      for (const ev of UNLOCK_EVENTS) {
        window.removeEventListener(ev, unlock, true);
      }
      if (this.unlockCleanup === cleanup) {
        this.unlockCleanup = null;
      }
    };
    const unlock = () => {
      if (this.muted || isDocumentHidden()) {
        return;
      }
      ensurePlaybackAudioSession();
      const ctx = this.ensure();
      if (!ctx) {
        cleanup();
        return;
      }
      if (ctx.state === 'running') {
        cleanup();
        return;
      }
      if (ctx.state === 'closed') {
        return;
      }
      kickstartSilentAudio(ctx);
      void ctx
        .resume()
        .then(() => {
          if (this.reconcilePostResume(ctx, cleanup)) {
            if (ctx.state === 'running') cleanup();
          }
        })
        .catch(() => {
          // Keep listeners attached so the next gesture retries cleanly on iPad Safari.
          if (this.ctx !== ctx || ctx.state === 'closed') {
            this.attachUnlock();
          }
        });
    };
    this.unlockCleanup = cleanup;
    for (const ev of UNLOCK_EVENTS) {
      // Capture phase ensures HoldButton stopPropagation() never blocks iPad unlock.
      window.addEventListener(ev, unlock, {capture: true, passive: true});
    }
  }

  /**
   * Manually resumes the context — call from a click handler if needed.
   * No-ops while muted or `document.hidden` is true.
   */
  resume() {
    if (this.muted || isDocumentHidden()) {
      return;
    }
    ensurePlaybackAudioSession();
    const ctx = this.ensure();
    if (ctx && isResumableAudioState(ctx.state)) {
      kickstartSilentAudio(ctx);
      this.resumeWithUnlock(ctx);
    }
  }

  /** Prepares to play a one-shot. Returns null when muted, hidden, or unavailable. */
  private begin(): Beat | null {
    if (this.muted || isDocumentHidden()) {
      return null;
    }
    const ctx = this.ensure();
    const out = this.sfxMaster;
    if (!ctx || !out) return null;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    // Defense-in-depth: ensure active unmuted gain buses are never stuck at 0.
    if (out.gain.value <= 0.001) {
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(1, now);
    }
    if (this.master && Math.abs(this.master.gain.value - this.volume) > 0.001) {
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.volume, now);
    }
    if (isResumableAudioState(ctx.state)) {
      this.attachUnlock();
    }
    return {ctx, out, now};
  }

  // --- Master controls -------------------------------------------------------

  /** Set master volume (0..1). Affects SFX. */
  setVolume(v: number) {
    if (!Number.isFinite(v)) return;
    this.volume = Math.max(0, Math.min(1, v));
    if (
      this.master &&
      this.ctx &&
      !this.muted &&
      Number.isFinite(this.ctx.currentTime)
    ) {
      const now = Math.max(0, this.ctx.currentTime);
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setValueAtTime(this.volume, now);
    }
  }

  /** Toggle global SFX mute. Returns the new muted state. */
  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopDizzyRattle();
      this.stopBakeryDoorCreak();
    }
    this.notifyMuteListeners(muted);
    if (this.sfxMaster && this.ctx && Number.isFinite(this.ctx.currentTime)) {
      const now = Math.max(0, this.ctx.currentTime);
      this.sfxMaster.gain.cancelScheduledValues(now);
      this.sfxMaster.gain.setValueAtTime(muted ? 0 : 1, now);
    }
    if (!this.ctx || this.ctx.state === 'closed') return;
    if (muted) {
      this.suspendedByHidden = false;
      if (this.ctx.state === 'running') {
        this.suspendAndReconcile(this.ctx);
      }
      return;
    }
    if (isResumableAudioState(this.ctx.state)) {
      if (isDocumentHidden()) {
        this.suspendedByHidden = true;
        return;
      }
      this.suspendedByHidden = false;
      ensurePlaybackAudioSession();
      if (this.master && Number.isFinite(this.ctx.currentTime)) {
        const t = Math.max(0, this.ctx.currentTime);
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(this.volume, t);
      }
      kickstartSilentAudio(this.ctx);
      this.resumeWithUnlock(this.ctx);
    }
  }

  getMuteState(): boolean {
    return this.muted;
  }

  /** Read-only check combining SFX mute state and document visibility. */
  isSfxMuted(): boolean {
    return this.muted || isDocumentHidden();
  }

  /** Returns the shared unlocked AudioContext (reuses existing context, never creates a competing one). */
  getContext(): AudioContext | null {
    if (this.muted || isDocumentHidden()) return null;
    if (this.ctx && this.ctx.state !== 'closed') return this.ctx;
    return this.ensure();
  }

  /** Returns the shared master SFX bus destination node routed through the limiter/compressor. */
  getSfxDestination(): AudioNode | null {
    if (!this.getContext()) return null;
    return this.sfxMaster;
  }

  /** Subscribe to mute/hidden transitions so procedural helpers can silence active voices immediately. */
  onMuteChange(listener: (muted: boolean) => void): () => void {
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }

  private notifyMuteListeners(muted: boolean): void {
    this.muteListeners.forEach((listener) => {
      try {
        listener(muted);
      } catch {
        // Ignore listener errors so mute transitions never fail.
      }
    });
  }

  // --- Synthesis helpers -----------------------------------------------------

  /** Schedule one enveloped oscillator. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private blip(
    b: Beat,
    at: number,
    o: {
      freq: number;
      freqTo?: number;
      dur: number;
      type?: OscillatorType;
      gain?: number;
      glide?: 'exp' | 'lin';
    },
  ) {
    if (
      !Number.isFinite(at) ||
      !Number.isFinite(o.freq) ||
      !Number.isFinite(o.dur) ||
      o.dur <= 0
    ) {
      return;
    }
    const {ctx, out} = b;
    const startAt = Math.max(0, at);
    const dur = o.dur;
    const isLinear = (o.glide ?? 'exp') === 'lin';
    const startFreq = isLinear ? o.freq : Math.max(1, o.freq);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = o.type ?? 'square';
    osc.frequency.setValueAtTime(startFreq, startAt);
    if (o.freqTo !== undefined && Number.isFinite(o.freqTo)) {
      if (isLinear) {
        osc.frequency.linearRampToValueAtTime(o.freqTo, startAt + dur);
      } else {
        // Exponential ramps cannot target <= 0.
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(1, o.freqTo),
          startAt + dur,
        );
      }
    }

    const peak =
      o.gain !== undefined && Number.isFinite(o.gain)
        ? Math.max(0.0001, o.gain)
        : 0.15;
    g.gain.setValueAtTime(peak, startAt);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(g);
    g.connect(out);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }

  /** Schedule a filtered white-noise burst (impacts, explosions). */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private noiseBurst(
    b: Beat,
    at: number,
    o: {dur: number; gain?: number; from?: number; to?: number},
  ) {
    if (!Number.isFinite(at) || !Number.isFinite(o.dur) || o.dur <= 0) {
      return;
    }
    const {ctx, out} = b;
    const startAt = Math.max(0, at);
    const dur = o.dur;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const fromFreq =
      o.from !== undefined && Number.isFinite(o.from)
        ? Math.max(1, o.from)
        : 1000;
    const toFreq =
      o.to !== undefined && Number.isFinite(o.to) ? Math.max(1, o.to) : 80;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(fromFreq, startAt);
    filter.frequency.exponentialRampToValueAtTime(toFreq, startAt + dur);

    const peak =
      o.gain !== undefined && Number.isFinite(o.gain)
        ? Math.max(0.0001, o.gain)
        : 0.18;
    const g = ctx.createGain();
    g.gain.setValueAtTime(peak, startAt);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(out);
    src.start(startAt);
    src.stop(startAt + dur);
  }

  /** Cached 1-second mono white noise buffer for airy/paper/rattle foley. */
  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBufferCache && this.noiseBufferCache.sampleRate === ctx.sampleRate) {
      return this.noiseBufferCache;
    }
    const len = Math.max(1, Math.floor(ctx.sampleRate * 1.0));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBufferCache = buffer;
    return buffer;
  }

  /** Filtered noise burst with smooth attack and decay (gentle sketchbook foley). */
  private filteredNoise(
    b: Beat,
    at: number,
    o: {
      dur: number;
      gain: number;
      type?: BiquadFilterType;
      freqFrom: number;
      freqTo?: number;
      q?: number;
      attack?: number;
    },
  ) {
    if (!Number.isFinite(at) || !Number.isFinite(o.dur) || o.dur <= 0) return;
    const {ctx, out} = b;
    const startAt = Math.max(0, at);
    const dur = o.dur;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = o.type ?? 'bandpass';
    const f0 = Math.max(20, o.freqFrom);
    filter.frequency.setValueAtTime(f0, startAt);
    if (o.freqTo !== undefined && Number.isFinite(o.freqTo)) {
      filter.frequency.exponentialRampToValueAtTime(
        Math.max(20, o.freqTo),
        startAt + dur,
      );
    }
    filter.Q.setValueAtTime(o.q ?? 1.2, startAt);

    const g = ctx.createGain();
    const atk = Math.min(dur * 0.4, Math.max(0.002, o.attack ?? 0.008));
    const peak = Math.max(0.0001, o.gain);
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(peak, startAt + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(out);
    src.start(startAt, Math.random() * 0.5);
    src.stop(startAt + dur + 0.02);
  }

  /** Softly attacked enveloped oscillator (avoids harsh click transients). */
  private softTone(
    b: Beat,
    at: number,
    o: {
      type?: OscillatorType;
      freq: number;
      freqTo?: number;
      dur: number;
      gain: number;
      attack?: number;
    },
  ) {
    if (
      !Number.isFinite(at) ||
      !Number.isFinite(o.freq) ||
      !Number.isFinite(o.dur) ||
      o.dur <= 0
    ) {
      return;
    }
    const {ctx, out} = b;
    const startAt = Math.max(0, at);
    const dur = o.dur;
    const atk = Math.min(dur * 0.4, Math.max(0.003, o.attack ?? 0.007));

    const osc = ctx.createOscillator();
    osc.type = o.type ?? 'sine';
    osc.frequency.setValueAtTime(Math.max(1, o.freq), startAt);
    if (o.freqTo !== undefined && Number.isFinite(o.freqTo)) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(1, o.freqTo),
        startAt + dur,
      );
    }

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(Math.max(0.0001, o.gain), startAt + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);

    osc.connect(g);
    g.connect(out);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }

  /** Small random multiplier so rapid-fire sounds don't feel robotic. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private vary(amount = 0.04): number {
    return 1 + (Math.random() * 2 - 1) * amount;
  }

  // --- Sound effects ---------------------------------------------------------

  /** Generic one-shot tone — escape hatch for custom blips. */
  playTone(o: {
    type?: OscillatorType;
    freq: number;
    freqTo?: number;
    dur?: number;
    gain?: number;
  }) {
    const b = this.begin();
    if (!b) return;
    this.softTone(b, b.now, {
      type: o.type ?? 'sine',
      freq: o.freq,
      freqTo: o.freqTo,
      dur: o.dur ?? 0.15,
      gain: o.gain ?? 0.1,
    });
  }

  // --- Potato Sketch handcrafted notebook SFX ---

  /** 1. Regular jump — light, airy, gentle upward-swept "fwip". */
  playJumpFwip() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.035);
    this.filteredNoise(b, b.now, {
      dur: 0.115,
      gain: 0.1,
      type: 'bandpass',
      freqFrom: 620 * v,
      freqTo: 2200 * v,
      q: 1.7,
      attack: 0.014,
    });
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 235 * v,
      freqTo: 560 * v,
      dur: 0.11,
      gain: 0.09,
      attack: 0.01,
    });
    this.softTone(b, b.now + 0.01, {
      type: 'triangle',
      freq: 330 * v,
      freqTo: 690 * v,
      dur: 0.085,
      gain: 0.038,
      attack: 0.01,
    });
  }

  /** 2. Enemy / dizzy Captain Cake head-stomp — short, bouncy, squishy "bop!". */
  playSquishyBop() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    const {ctx, out, now} = b;
    // Snappy pitch-bend bubble pop (quick rise then bouncy settle)
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195 * v, now);
    osc.frequency.exponentialRampToValueAtTime(530 * v, now + 0.042);
    osc.frequency.exponentialRampToValueAtTime(245 * v, now + 0.115);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.125);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);

    // Tiny damped harmonic squelch
    this.softTone(b, now + 0.006, {
      type: 'triangle',
      freq: 410 * v,
      freqTo: 185 * v,
      dur: 0.09,
      gain: 0.11,
      attack: 0.005,
    });
    // Soft plush impact whisper
    this.filteredNoise(b, now, {
      dur: 0.04,
      gain: 0.06,
      type: 'bandpass',
      freqFrom: 880 * v,
      freqTo: 360 * v,
      q: 1.5,
      attack: 0.004,
    });
  }

  /**
   * Shared joyful cartoon rubbery spring synthesizer ("BOI-oi-oing!").
   * Creates brand-new independent oscillator/LFO/filter/gain nodes on every call
   * so rapid consecutive bounces always overlap cleanly without clipping or cutting off.
   */
  private synthesizeSpringBoing(
    b: Beat,
    options: {delaySec: number; pitchScale: number; durSec: number; peakGain: number},
  ): void {
    try {
      const {ctx, out, now} = b;
      const startAt = Math.max(0, now + Math.max(0, options.delaySec));
      const dur = Math.max(0.18, options.durSec);
      const p = Math.max(0.5, options.pitchScale);
      const peak = Math.max(0.05, Math.min(0.85, options.peakGain));
      const v = this.vary(0.025) * p;

      // Fresh per-bounce voice gain bus routed through sfxMaster -> compressor -> master -> destination
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, startAt);
      voiceGain.gain.linearRampToValueAtTime(peak, startAt + 0.008);
      voiceGain.gain.exponentialRampToValueAtTime(peak * 0.72, startAt + dur * 0.56);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
      voiceGain.connect(out);

      // Layer 1: Primary rubbery sine spring ("BOI-oi-oing!")
      const mainOsc = ctx.createOscillator();
      mainOsc.type = 'sine';
      mainOsc.frequency.setValueAtTime(Math.max(1, 185 * v), startAt);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 440 * v), startAt + 0.048);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 520 * v), startAt + 0.105);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 365 * v), startAt + 0.165);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 480 * v), startAt + 0.23);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 395 * v), startAt + 0.285);
      mainOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 455 * v), startAt + dur);

      const mainGain = ctx.createGain();
      mainGain.gain.setValueAtTime(0.76, startAt);
      mainOsc.connect(mainGain);
      mainGain.connect(voiceGain);

      // Layer 2: Warm triangle octave harmonic through soft lowpass so small iPad speakers carry the twang!
      const harmOsc = ctx.createOscillator();
      harmOsc.type = 'triangle';
      harmOsc.frequency.setValueAtTime(Math.max(1, 370 * v), startAt);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 880 * v), startAt + 0.048);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 1040 * v), startAt + 0.105);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 730 * v), startAt + 0.165);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 960 * v), startAt + 0.23);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 790 * v), startAt + 0.285);
      harmOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 910 * v), startAt + dur);

      const harmFilter = ctx.createBiquadFilter();
      harmFilter.type = 'lowpass';
      harmFilter.frequency.setValueAtTime(Math.max(100, 1850 * p), startAt);
      harmFilter.frequency.exponentialRampToValueAtTime(Math.max(100, 920 * p), startAt + dur);
      harmFilter.Q.setValueAtTime(1.1, startAt);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.32, startAt);
      harmOsc.connect(harmFilter);
      harmFilter.connect(harmGain);
      harmGain.connect(voiceGain);

      // Rubbery pitch-wobble LFO modulating both fundamental & octave coherently (16 Hz -> 11 Hz)
      const lfoOsc = ctx.createOscillator();
      lfoOsc.type = 'sine';
      lfoOsc.frequency.setValueAtTime(16.0, startAt);
      lfoOsc.frequency.exponentialRampToValueAtTime(11.0, startAt + dur);

      const lfoMainGain = ctx.createGain();
      lfoMainGain.gain.setValueAtTime(Math.max(1, 130 * p), startAt);
      lfoMainGain.gain.exponentialRampToValueAtTime(Math.max(1, 18 * p), startAt + dur);

      const lfoHarmGain = ctx.createGain();
      lfoHarmGain.gain.setValueAtTime(Math.max(1, 260 * p), startAt);
      lfoHarmGain.gain.exponentialRampToValueAtTime(Math.max(1, 36 * p), startAt + dur);

      lfoOsc.connect(lfoMainGain);
      lfoMainGain.connect(mainOsc.frequency);
      lfoOsc.connect(lfoHarmGain);
      lfoHarmGain.connect(harmOsc.frequency);

      // Layer 3: Crisp tiny contact-pluck transient right at leaf/spring impact
      const snapOsc = ctx.createOscillator();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(Math.max(1, 310 * v), startAt);
      snapOsc.frequency.exponentialRampToValueAtTime(Math.max(1, 145 * v), startAt + 0.042);

      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.0001, startAt);
      snapGain.gain.linearRampToValueAtTime(0.24, startAt + 0.004);
      snapGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.046);

      snapOsc.connect(snapGain);
      snapGain.connect(voiceGain);

      const stopAt = startAt + dur + 0.035;
      mainOsc.onended = () => {
        const allNodes: AudioNode[] = [
          mainOsc,
          mainGain,
          harmOsc,
          harmFilter,
          harmGain,
          lfoOsc,
          lfoMainGain,
          lfoHarmGain,
          snapOsc,
          snapGain,
          voiceGain,
        ];
        for (const node of allNodes) {
          try {
            node.disconnect();
          } catch {
            // Already disconnected
          }
        }
      };

      mainOsc.start(startAt);
      harmOsc.start(startAt);
      lfoOsc.start(startAt);
      snapOsc.start(startAt);

      mainOsc.stop(stopAt);
      harmOsc.stop(stopAt);
      lfoOsc.stop(stopAt);
      snapOsc.stop(startAt + 0.06);
    } catch (err) {
      if (typeof console !== 'undefined' && typeof console.warn === 'function') {
        console.warn('[audio] spring boing synthesis error:', err);
      }
    }
  }

  /** 2b. Bouncy Leaf / Lily Pad / Spring Platform — clear playful cartoon spring "BOI-oi-oing!" (~0.36s). */
  playLilyPadBoing() {
    const b = this.begin();
    if (!b) return;
    this.synthesizeSpringBoing(b, {
      delaySec: 0,
      pitchScale: 1.0,
      durSec: 0.36,
      peakGain: 0.68,
    });
  }

  /** 2c. Super Bounce (holding Jump during head-stomp) — bright rising spring "boing!" layered after squishy bop. */
  playSuperBounceBoing() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.025);
    // Crisp slightly higher pitch-wobble boing layered cleanly 22ms after squishy bop
    this.synthesizeSpringBoing(b, {
      delaySec: 0.022,
      pitchScale: 1.18,
      durSec: 0.33,
      peakGain: 0.56,
    });
    // Soft airy pencil-swoosh lift-off whisper
    this.filteredNoise(b, b.now + 0.02, {
      dur: 0.19,
      gain: 0.09,
      type: 'bandpass',
      freqFrom: 760 * v,
      freqTo: 2900 * v,
      q: 1.8,
      attack: 0.016,
    });
    // Tiny sparkling harmonic twinkles near the lift-off
    this.softTone(b, b.now + 0.1, {
      type: 'sine',
      freq: 880 * v,
      dur: 0.18,
      gain: 0.065,
      attack: 0.005,
    });
    this.softTone(b, b.now + 0.155, {
      type: 'sine',
      freq: 1174.66 * v,
      dur: 0.22,
      gain: 0.055,
      attack: 0.005,
    });
  }

  /** 3. Side bump (losing a heart) — warm low "bonk". */
  playSideBumpBonk() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    // Dull hollow descending low tone
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 168 * v,
      freqTo: 66 * v,
      dur: 0.21,
      gain: 0.25,
      attack: 0.005,
    });
    // Tiny soft hollow knock
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 245 * v,
      freqTo: 86 * v,
      dur: 0.11,
      gain: 0.13,
      attack: 0.004,
    });
    // Muted cushion puff
    this.filteredNoise(b, b.now, {
      dur: 0.085,
      gain: 0.085,
      type: 'lowpass',
      freqFrom: 420 * v,
      freqTo: 110,
      q: 0.9,
      attack: 0.004,
    });
  }

  /** 4. Star collect — delicate sparkling bell "ting" with clearly rising triad pitch. */
  playStarTing(starIndex: number) {
    const b = this.begin();
    if (!b) return;
    const triad = [783.99, 987.77, 1174.66]; // G5 -> B5 -> D6
    const idx = Math.max(0, Math.min(triad.length - 1, Math.floor(starIndex)));
    const freq = triad[idx];
    // Pure delicate bell fundamental
    this.softTone(b, b.now, {
      type: 'sine',
      freq,
      dur: 0.36,
      gain: 0.14,
      attack: 0.005,
    });
    // Gentle bright shimmer overtone (octave)
    this.softTone(b, b.now, {
      type: 'sine',
      freq: freq * 2,
      dur: 0.22,
      gain: 0.042,
      attack: 0.004,
    });
    // Tiny airy sparkle harmonic (3rd partial)
    this.softTone(b, b.now + 0.004, {
      type: 'sine',
      freq: freq * 3,
      dur: 0.13,
      gain: 0.015,
      attack: 0.003,
    });
  }

  /** 5a. Captain Cake wall hit — big hollow cavity "thump" (deeper than player bonk). */
  playCakeWallThump() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.025);
    // Deep resonant hollow thud
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 132 * v,
      freqTo: 38 * v,
      dur: 0.36,
      gain: 0.34,
      attack: 0.006,
    });
    // Hollow low-mid cavity boom
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 196 * v,
      freqTo: 54 * v,
      dur: 0.26,
      gain: 0.16,
      attack: 0.005,
    });
    // Soft low-end double bounce
    this.softTone(b, b.now + 0.075, {
      type: 'sine',
      freq: 86 * v,
      freqTo: 42 * v,
      dur: 0.18,
      gain: 0.12,
      attack: 0.01,
    });
    // Soft air puff
    this.filteredNoise(b, b.now, {
      dur: 0.23,
      gain: 0.16,
      type: 'bandpass',
      freqFrom: 340 * v,
      freqTo: 85,
      q: 0.9,
      attack: 0.007,
    });
  }

  /** 5b. Captain Cake BONK_DIZZY — gentle wobbly shaker/pencil-cup rattle loop. */
  startDizzyRattle() {
    this.stopDizzyRattle();
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    if (ctx.state === 'closed') return;

    const rattleGain = ctx.createGain();
    rattleGain.gain.setValueAtTime(0.0001, now);
    rattleGain.gain.linearRampToValueAtTime(1.0, now + 0.045);

    const rattleDuckGain = ctx.createGain();
    rattleDuckGain.gain.setValueAtTime(this.rattleDucked ? 0.35 : 1.0, now);
    rattleGain.connect(rattleDuckGain);
    rattleDuckGain.connect(out);
    this.rattleDuckGain = rattleDuckGain;

    // Layer A: soft maraca / loose pencil-cup shaker rattle with undulating pitch/filter wobble
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.getNoiseBuffer(ctx);
    noiseSrc.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(2450, now);
    band.Q.setValueAtTime(2.4, now);

    const filterLfo = ctx.createOscillator();
    filterLfo.type = 'sine';
    filterLfo.frequency.setValueAtTime(3.1, now);
    const filterLfoAmt = ctx.createGain();
    filterLfoAmt.gain.setValueAtTime(720, now);
    filterLfo.connect(filterLfoAmt);
    filterLfoAmt.connect(band.frequency);

    const shakeVca = ctx.createGain();
    shakeVca.gain.setValueAtTime(0.028, now);
    const shakeLfo = ctx.createOscillator();
    shakeLfo.type = 'sine';
    shakeLfo.frequency.setValueAtTime(8.5, now);
    const shakeLfoAmt = ctx.createGain();
    shakeLfoAmt.gain.setValueAtTime(0.024, now);
    shakeLfo.connect(shakeLfoAmt);
    shakeLfoAmt.connect(shakeVca.gain);

    noiseSrc.connect(band);
    band.connect(shakeVca);
    shakeVca.connect(rattleGain);

    // Layer B: gentle undulating hollow wobble cartoon tone
    const wobbleOsc = ctx.createOscillator();
    wobbleOsc.type = 'triangle';
    wobbleOsc.frequency.setValueAtTime(275, now);

    const pitchLfo = ctx.createOscillator();
    pitchLfo.type = 'sine';
    pitchLfo.frequency.setValueAtTime(4.7, now);
    const pitchLfoAmt = ctx.createGain();
    pitchLfoAmt.gain.setValueAtTime(42, now);
    pitchLfo.connect(pitchLfoAmt);
    pitchLfoAmt.connect(wobbleOsc.frequency);

    const wobbleFilter = ctx.createBiquadFilter();
    wobbleFilter.type = 'lowpass';
    wobbleFilter.frequency.setValueAtTime(640, now);

    const wobbleVca = ctx.createGain();
    wobbleVca.gain.setValueAtTime(0.028, now);
    const wobbleAmpLfo = ctx.createOscillator();
    wobbleAmpLfo.type = 'sine';
    wobbleAmpLfo.frequency.setValueAtTime(4.7, now);
    const wobbleAmpAmt = ctx.createGain();
    wobbleAmpAmt.gain.setValueAtTime(0.016, now);
    wobbleAmpLfo.connect(wobbleAmpAmt);
    wobbleAmpAmt.connect(wobbleVca.gain);

    wobbleOsc.connect(wobbleFilter);
    wobbleFilter.connect(wobbleVca);
    wobbleVca.connect(rattleGain);

    const nodes: AudioScheduledSourceNode[] = [
      noiseSrc,
      filterLfo,
      shakeLfo,
      wobbleOsc,
      pitchLfo,
      wobbleAmpLfo,
    ];
    for (const n of nodes) {
      try {
        n.start(now);
      } catch {
        // Ignore start failures on suspended/closing contexts
      }
    }

    const allDisconnectNodes: AudioNode[] = [
      ...nodes,
      band,
      filterLfoAmt,
      shakeVca,
      shakeLfoAmt,
      pitchLfoAmt,
      wobbleFilter,
      wobbleVca,
      wobbleAmpAmt,
      rattleGain,
      rattleDuckGain,
    ];

    let stopped = false;
    const cleanup = () => {
      if (stopped) return;
      stopped = true;
      const t = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      const immediate = ctx.state !== 'running';
      try {
        const cur = Number.isFinite(rattleGain.gain.value)
          ? Math.max(0.0001, rattleGain.gain.value)
          : 1.0;
        rattleGain.gain.cancelScheduledValues(t);
        rattleGain.gain.setValueAtTime(cur, t);
        rattleGain.gain.setTargetAtTime(0.0001, t, immediate ? 0.001 : 0.008);
      } catch {
        // Ignore gain automation errors
      }
      for (const n of nodes) {
        try {
          n.stop(immediate ? t : t + 0.03);
        } catch {
          // Node may already be stopped
        }
      }
      const disconnectAll = () => {
        for (const node of allDisconnectNodes) {
          try {
            node.disconnect();
          } catch {
            // Already disconnected
          }
        }
      };
      if (immediate) {
        disconnectAll();
      } else if (typeof window !== 'undefined') {
        window.setTimeout(disconnectAll, 60);
      } else {
        disconnectAll();
      }
    };

    this.rattleCleanup = cleanup;
    if (typeof window !== 'undefined') {
      this.rattleSafetyTimer = window.setTimeout(() => {
        this.stopDizzyRattle();
      }, 5200);
    }
  }

  /** Gently lower/restore the dizzy wobble rattle so Dizzy Voice stays clear. */
  setDizzyRattleDucked(ducked: boolean) {
    this.rattleDucked = ducked;
    const gain = this.rattleDuckGain;
    const ctx = this.ctx;
    if (!gain || !ctx || ctx.state === 'closed') return;
    const now = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
    try {
      const cur = Number.isFinite(gain.gain.value)
        ? Math.max(0.0001, gain.gain.value)
        : 1.0;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(cur, now);
      gain.gain.setTargetAtTime(ducked ? 0.35 : 1.0, now, ducked ? 0.05 : 0.14);
    } catch {
      // Ignore gain automation errors
    }
  }

  /** Immediately stop any active Captain Cake dizzy wobble rattle. */
  stopDizzyRattle() {
    this.rattleDucked = false;
    this.rattleDuckGain = null;
    if (this.rattleSafetyTimer !== null) {
      if (typeof window !== 'undefined') {
        window.clearTimeout(this.rattleSafetyTimer);
      }
      this.rattleSafetyTimer = null;
    }
    if (this.rattleCleanup) {
      const fn = this.rattleCleanup;
      this.rattleCleanup = null;
      fn();
    }
  }

  /** 5c. Level 4 opening — gentle, playful wooden bakery door creak (~0.62s). */
  playBakeryDoorCreak(): boolean {
    this.stopBakeryDoorCreak();
    const b = this.begin();
    if (!b) return false;
    const {ctx, out, now} = b;
    if (ctx.state === 'closed') return false;

    const dur = 0.62;
    const v = this.vary(0.03);

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, now);
    bus.gain.linearRampToValueAtTime(1.0, now + 0.045);
    bus.gain.setValueAtTime(1.0, now + dur - 0.14);
    bus.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.03);
    bus.connect(out);

    // Layer 1: playful wooden hinge "ee-er-eeek" stick-slip sawtooth through warm bandpass
    const hingeOsc = ctx.createOscillator();
    hingeOsc.type = 'sawtooth';
    hingeOsc.frequency.setValueAtTime(192 * v, now);
    hingeOsc.frequency.linearRampToValueAtTime(248 * v, now + 0.16);
    hingeOsc.frequency.linearRampToValueAtTime(182 * v, now + 0.31);
    hingeOsc.frequency.linearRampToValueAtTime(232 * v, now + 0.47);
    hingeOsc.frequency.linearRampToValueAtTime(168 * v, now + dur);

    const hingeFilter = ctx.createBiquadFilter();
    hingeFilter.type = 'bandpass';
    hingeFilter.Q.setValueAtTime(3.8, now);
    hingeFilter.frequency.setValueAtTime(520 * v, now);
    hingeFilter.frequency.exponentialRampToValueAtTime(810 * v, now + 0.22);
    hingeFilter.frequency.exponentialRampToValueAtTime(440 * v, now + dur);

    const hingeGain = ctx.createGain();
    hingeGain.gain.setValueAtTime(0.0001, now);
    hingeGain.gain.linearRampToValueAtTime(0.068, now + 0.07);
    hingeGain.gain.linearRampToValueAtTime(0.034, now + 0.24);
    hingeGain.gain.linearRampToValueAtTime(0.062, now + 0.4);
    hingeGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    hingeOsc.connect(hingeFilter);
    hingeFilter.connect(hingeGain);
    hingeGain.connect(bus);

    // Layer 2: warm hollow wood panel resonance
    const woodOsc = ctx.createOscillator();
    woodOsc.type = 'triangle';
    woodOsc.frequency.setValueAtTime(288 * v, now);
    woodOsc.frequency.linearRampToValueAtTime(355 * v, now + 0.18);
    woodOsc.frequency.linearRampToValueAtTime(255 * v, now + 0.34);
    woodOsc.frequency.linearRampToValueAtTime(318 * v, now + 0.49);
    woodOsc.frequency.linearRampToValueAtTime(240 * v, now + dur);

    const woodFilter = ctx.createBiquadFilter();
    woodFilter.type = 'lowpass';
    woodFilter.frequency.setValueAtTime(680, now);

    const woodGain = ctx.createGain();
    woodGain.gain.setValueAtTime(0.0001, now);
    woodGain.gain.linearRampToValueAtTime(0.055, now + 0.08);
    woodGain.gain.linearRampToValueAtTime(0.028, now + 0.28);
    woodGain.gain.linearRampToValueAtTime(0.048, now + 0.44);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    woodOsc.connect(woodFilter);
    woodFilter.connect(woodGain);
    woodGain.connect(bus);

    // Layer 3: subtle woody scrape noise texture
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.getNoiseBuffer(ctx);
    noiseSrc.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.Q.setValueAtTime(2.2, now);
    noiseFilter.frequency.setValueAtTime(920 * v, now);
    noiseFilter.frequency.exponentialRampToValueAtTime(1680 * v, now + 0.28);
    noiseFilter.frequency.exponentialRampToValueAtTime(980 * v, now + dur);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.036, now + 0.06);
    noiseGain.gain.linearRampToValueAtTime(0.016, now + 0.25);
    noiseGain.gain.linearRampToValueAtTime(0.032, now + 0.43);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(bus);

    const sources: AudioScheduledSourceNode[] = [hingeOsc, woodOsc, noiseSrc];
    const allNodes: AudioNode[] = [
      ...sources,
      hingeFilter,
      hingeGain,
      woodFilter,
      woodGain,
      noiseFilter,
      noiseGain,
      bus,
    ];

    for (const s of sources) {
      try {
        s.start(now);
        s.stop(now + dur + 0.05);
      } catch {
        // Ignore start/stop errors on closing contexts
      }
    }

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (this.doorCreakCleanup === cleanup) {
        this.doorCreakCleanup = null;
      }
      const t = Number.isFinite(ctx.currentTime) ? Math.max(0, ctx.currentTime) : 0;
      const immediate = ctx.state !== 'running';
      try {
        const cur = Number.isFinite(bus.gain.value)
          ? Math.max(0.0001, bus.gain.value)
          : 1.0;
        bus.gain.cancelScheduledValues(t);
        bus.gain.setValueAtTime(cur, t);
        bus.gain.setTargetAtTime(0.0001, t, immediate ? 0.001 : 0.01);
      } catch {
        // Ignore automation error
      }
      for (const s of sources) {
        try {
          s.stop(immediate ? t : t + 0.03);
        } catch {
          // Already stopped
        }
      }
      const disconnectAll = () => {
        for (const n of allNodes) {
          try {
            n.disconnect();
          } catch {
            // Already disconnected
          }
        }
      };
      if (immediate) {
        disconnectAll();
      } else if (typeof window !== 'undefined') {
        window.setTimeout(disconnectAll, 70);
      } else {
        disconnectAll();
      }
    };

    this.doorCreakCleanup = cleanup;
    if (typeof window !== 'undefined') {
      window.setTimeout(cleanup, Math.ceil((dur + 0.12) * 1000));
    }
    return true;
  }

  /** Immediately stops any in-progress bakery door creak SFX. */
  stopBakeryDoorCreak() {
    if (this.doorCreakCleanup) {
      const fn = this.doorCreakCleanup;
      this.doorCreakCleanup = null;
      fn();
    }
  }

  /** 6a. Pocket flag unfolds — crisp, gentle "paper frrrip". */
  playPaperFrrrip() {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    const dur = 0.34;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.5, now);
    filter.frequency.setValueAtTime(1350, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1750, now + dur);

    // Rapid fluttering paper-crinkle gain modulation (~26 Hz)
    const flutterEnv = ctx.createGain();
    flutterEnv.gain.setValueAtTime(0.0001, now);
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const t = now + (i / steps) * (dur - 0.04);
      const peak = (i % 2 === 0 ? 0.14 : 0.055) * (1 - (i / steps) * 0.45);
      flutterEnv.gain.linearRampToValueAtTime(Math.max(0.0001, peak), t + 0.014);
    }
    flutterEnv.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(flutterEnv);
    flutterEnv.connect(out);
    src.start(now, 0.05);
    src.stop(now + dur + 0.02);

    // Soft bright paper snap as the banner catches air
    this.filteredNoise(b, now + 0.22, {
      dur: 0.1,
      gain: 0.065,
      type: 'highpass',
      freqFrom: 2100,
      freqTo: 1400,
      q: 0.8,
      attack: 0.006,
    });
  }

  /** 6b. Flag pole plants in ground — cute little short woody "tap". */
  playPolePlantTap() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.03);
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 350 * v,
      freqTo: 128 * v,
      dur: 0.072,
      gain: 0.2,
      attack: 0.003,
    });
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 540 * v,
      freqTo: 240 * v,
      dur: 0.042,
      gain: 0.075,
      attack: 0.002,
    });
    this.filteredNoise(b, b.now, {
      dur: 0.036,
      gain: 0.11,
      type: 'bandpass',
      freqFrom: 1120 * v,
      freqTo: 480,
      q: 2.6,
      attack: 0.002,
    });
  }

  // --- Secret Room cozy synthesized SFX (same gentle compressed bus, respects mute) ---

  /** Soft airy whoosh when entering or exiting a secret room. */
  playSecretWhoosh() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.04);
    this.filteredNoise(b, b.now, {
      dur: 0.24,
      gain: 0.085,
      type: 'bandpass',
      freqFrom: 420 * v,
      freqTo: 1380 * v,
      q: 1.4,
      attack: 0.045,
    });
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 290 * v,
      freqTo: 520 * v,
      dur: 0.19,
      gain: 0.042,
      attack: 0.03,
    });
  }

  /** Ascending warm sparkle chime as each firefly lights up (1 -> 2 -> 3). */
  playFireflyChime(stepIndex: number) {
    const b = this.begin();
    if (!b) return;
    const scale = [659.25, 830.61, 987.77]; // E5 -> G#5 -> B5 warm golden triad
    const idx = Math.max(0, Math.min(scale.length - 1, Math.floor(stepIndex)));
    const f = scale[idx];
    this.softTone(b, b.now, {
      type: 'sine',
      freq: f,
      dur: 0.34,
      gain: 0.115,
      attack: 0.006,
    });
    this.softTone(b, b.now + 0.045, {
      type: 'sine',
      freq: f * 1.5,
      dur: 0.28,
      gain: 0.06,
      attack: 0.006,
    });
    this.softTone(b, b.now + 0.09, {
      type: 'sine',
      freq: f * 2,
      dur: 0.22,
      gain: 0.032,
      attack: 0.005,
    });
  }

  /** Playful bright musical cookie tin ping (pentatonic C5, D5, E5, G5). */
  playCookieTinNote(noteIndex: number) {
    const b = this.begin();
    if (!b) return;
    const notes = [523.25, 587.33, 659.25, 783.99]; // C5 -> D5 -> E5 -> G5
    const idx = Math.max(0, Math.min(notes.length - 1, Math.floor(noteIndex)));
    const f = notes[idx];
    // Warm hollow cookie-tin body (marimba-like triangle + sine)
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: f,
      dur: 0.32,
      gain: 0.135,
      attack: 0.004,
    });
    this.softTone(b, b.now, {
      type: 'sine',
      freq: f * 2.02,
      dur: 0.15,
      gain: 0.048,
      attack: 0.003,
    });
    // Tiny soft lid tap
    this.filteredNoise(b, b.now, {
      dur: 0.03,
      gain: 0.055,
      type: 'bandpass',
      freqFrom: 1450,
      freqTo: 780,
      q: 2.2,
      attack: 0.002,
    });
  }

  /** Delicate twinkle chime when passing spare striped birthday candles. */
  playCandleTwinkle() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 1318.51 * v,
      dur: 0.18,
      gain: 0.06,
      attack: 0.004,
    });
    this.softTone(b, b.now + 0.05, {
      type: 'sine',
      freq: 1760 * v,
      dur: 0.22,
      gain: 0.042,
      attack: 0.004,
    });
  }

  /** Cute silly wobble chime when Captain Cake's portrait flips to a goofy grin. */
  playPortraitGiggle() {
    const b = this.begin();
    if (!b) return;
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 392,
      freqTo: 523.25,
      dur: 0.12,
      gain: 0.075,
      attack: 0.006,
    });
    this.softTone(b, b.now + 0.1, {
      type: 'sine',
      freq: 587.33,
      freqTo: 493.88,
      dur: 0.16,
      gain: 0.065,
      attack: 0.006,
    });
  }

  /** Gentle latch click & soft creak when the "Staff Only" door opens. */
  playDoorUnlockCreak() {
    const b = this.begin();
    if (!b) return;
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 420,
      freqTo: 610,
      dur: 0.065,
      gain: 0.085,
      attack: 0.003,
    });
    this.softTone(b, b.now + 0.08, {
      type: 'sine',
      freq: 215,
      freqTo: 295,
      dur: 0.28,
      gain: 0.052,
      attack: 0.025,
    });
    this.filteredNoise(b, b.now + 0.08, {
      dur: 0.22,
      gain: 0.036,
      type: 'bandpass',
      freqFrom: 760,
      freqTo: 1240,
      q: 2.0,
      attack: 0.02,
    });
  }

  /** Soft gentle graphite pencil-scratching strokes while drawing the Level 4 secret door (~1.05s). */
  playPencilScratch() {
    const b = this.begin();
    if (!b) return;
    const {now} = b;
    const strokes = [
      {at: 0.0, dur: 0.2, f0: 2100, f1: 2900, gain: 0.036},
      {at: 0.22, dur: 0.16, f0: 2400, f1: 1950, gain: 0.032},
      {at: 0.41, dur: 0.17, f0: 2200, f1: 2800, gain: 0.03},
      {at: 0.62, dur: 0.12, f0: 2600, f1: 2100, gain: 0.028},
      {at: 0.78, dur: 0.14, f0: 1900, f1: 2700, gain: 0.026},
      {at: 0.94, dur: 0.1, f0: 2300, f1: 3000, gain: 0.022},
    ];
    for (const s of strokes) {
      const v = this.vary(0.06);
      this.filteredNoise(b, now + s.at, {
        dur: s.dur,
        gain: s.gain,
        type: 'bandpass',
        freqFrom: s.f0 * v,
        freqTo: s.f1 * v,
        q: 2.2,
        attack: 0.012,
      });
    }
  }

  /** Soft shimmering watery ripple sweep when jumping into the Dressing Room mirror portal. */
  playMirrorRipple() {
    const b = this.begin();
    if (!b) return;
    const {ctx, out, now} = b;
    // Gentle filtered water-sweep whisper
    this.filteredNoise(b, now, {
      dur: 0.95,
      gain: 0.075,
      type: 'bandpass',
      freqFrom: 340,
      freqTo: 1680,
      q: 2.1,
      attack: 0.06,
    });
    // Rising shimmering droplet chimes (warbling sine notes)
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77]; // G4 B4 D5 G5 B5
    notes.forEach((freq, i) => {
      const t = now + i * 0.09;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.08, t + 0.52);
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(6.5, t);
      lfoGain.gain.setValueAtTime(9, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + 0.66);
      lfo.stop(t + 0.66);
    });
  }

  /** World 2-2 Street Race countdown beep (3, 2, 1) and bright GO! chime. */
  playRaceCountdownBeep(isGo = false) {
    const b = this.begin();
    if (!b) return;
    if (isGo) {
      this.softTone(b, b.now, {
        type: 'triangle',
        freq: 587.33,
        dur: 0.24,
        gain: 0.14,
        attack: 0.006,
      });
      this.softTone(b, b.now + 0.05, {
        type: 'sine',
        freq: 880.0,
        dur: 0.34,
        gain: 0.14,
        attack: 0.006,
      });
      this.softTone(b, b.now + 0.05, {
        type: 'sine',
        freq: 1174.66,
        dur: 0.28,
        gain: 0.08,
        attack: 0.006,
      });
    } else {
      this.softTone(b, b.now, {
        type: 'triangle',
        freq: 440.0,
        dur: 0.14,
        gain: 0.12,
        attack: 0.005,
      });
      this.softTone(b, b.now, {
        type: 'sine',
        freq: 880.0,
        dur: 0.08,
        gain: 0.035,
        attack: 0.004,
      });
    }
  }

  /** Brief airy turbo swoosh when crossing a boost strip or picking up star turbo fuel. */
  playBoostWhoosh() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    this.filteredNoise(b, b.now, {
      dur: 0.26,
      gain: 0.1,
      type: 'bandpass',
      freqFrom: 520 * v,
      freqTo: 2450 * v,
      q: 1.5,
      attack: 0.018,
    });
    this.softTone(b, b.now, {
      type: 'triangle',
      freq: 330 * v,
      freqTo: 690 * v,
      dur: 0.18,
      gain: 0.075,
      attack: 0.008,
    });
  }

  // INSERT_SFX_HERE
  /** Soft, cozy flour bag puff whoosh/pop fallback (Level 3 Crumb Trail Bakery). */
  playFlourBagPuff() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary(0.05);
    // Gentle cushioned low sack thump
    this.softTone(b, b.now, {
      type: 'sine',
      freq: 126 * v,
      freqTo: 52 * v,
      dur: 0.145,
      gain: 0.115,
      attack: 0.008,
    });
    // Soft billowy white-noise flour cloud whoosh
    this.filteredNoise(b, b.now, {
      dur: 0.3,
      gain: 0.135,
      type: 'lowpass',
      freqFrom: 960 * v,
      freqTo: 220 * v,
      q: 0.85,
      attack: 0.022,
    });
    // Delicate lingering powdery dust air tail
    this.filteredNoise(b, b.now + 0.028, {
      dur: 0.28,
      gain: 0.048,
      type: 'bandpass',
      freqFrom: 1850 * v,
      freqTo: 860 * v,
      q: 1.15,
      attack: 0.028,
    });
  }

  playRetroJump() {
    this.playJumpFwip();
  }

  playJumpLandingThud() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.softTone(b, b.now, { type: 'sine', freq: 132 * v, freqTo: 42 * v, dur: 0.11, gain: 0.09, attack: 0.004 });
    this.filteredNoise(b, b.now, { dur: 0.07, gain: 0.045, type: 'lowpass', freqFrom: 280, freqTo: 70, q: 0.8, attack: 0.004 });
  }

  playCoinPickup() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.softTone(b, b.now, { type: 'sine', freq: 987.77 * v, dur: 0.1, gain: 0.08 });
    this.softTone(b, b.now + 0.08, { type: 'sine', freq: 1318.51 * v, dur: 0.18, gain: 0.08 });
  }

  playMeleePunch() {
    this.playSquishyBop();
  }

  playErrorBuzz() {
    this.playSideBumpBonk();
  }

  playVictoryFanfare() {
    const b = this.begin();
    if (!b) return;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 E5 G5 C6 warm toy-piano fanfare
    notes.forEach((freq, i) => {
      this.softTone(b, b.now + i * 0.095, { type: 'triangle', freq, dur: 0.34, gain: 0.095, attack: 0.008 });
      this.softTone(b, b.now + i * 0.095, { type: 'sine', freq: freq * 2, dur: 0.22, gain: 0.03, attack: 0.006 });
    });
    const chordTime = notes.length * 0.095;
    notes.forEach((freq) => {
      this.softTone(b, b.now + chordTime, { type: 'triangle', freq, dur: 0.72, gain: 0.06, attack: 0.014 });
    });
  }

  playDefeatMotif() {
    const b = this.begin();
    if (!b) return;
    const notes = [311.13, 277.18, 246.94, 196.00];
    notes.forEach((freq, i) => {
      this.softTone(b, b.now + i * 0.15, { type: 'triangle', freq, dur: 0.3, gain: 0.085, attack: 0.01 });
      this.softTone(b, b.now + i * 0.15, { type: 'sine', freq: freq * 0.5, dur: 0.34, gain: 0.055, attack: 0.01 });
    });
  }

  playCrispClick() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.softTone(b, b.now, { type: 'sine', freq: 1120 * v, dur: 0.024, gain: 0.07, attack: 0.002 });
  }

  playConfirmSelect() {
    const b = this.begin();
    if (!b) return;
    const v = this.vary();
    this.softTone(b, b.now, { type: 'sine', freq: 523.25 * v, dur: 0.11, gain: 0.075, attack: 0.005 });
    this.softTone(b, b.now + 0.075, { type: 'sine', freq: 783.99 * v, dur: 0.16, gain: 0.085, attack: 0.005 });
  }

  playPowerupChime() {
    const b = this.begin();
    if (!b) return;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      this.softTone(b, b.now + i * 0.06, { type: 'sine', freq, dur: 0.16, gain: 0.055, attack: 0.005 });
    });
  }
}

/** Shared singleton — import and use anywhere. */
export const gameAudio = new GameAudio();

// ============================================================================
// GENERAL UTILITIES & MATH HELPERS
// ============================================================================

export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(max, value));
};

export const shuffle = <T,>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

export const formatTime = (seconds: number): string => {
  const clamped = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(clamped / 60);
  const remaining = clamped % 60;
  return `${minutes}:${remaining.toString().padStart(2, '0')}`;
};

export const prepareCanvas = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void => {
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const displayWidth = Math.floor(width * scale);
  const displayHeight = Math.floor(height * scale);

  if (
    ctx.canvas.width !== displayWidth ||
    ctx.canvas.height !== displayHeight
  ) {
    ctx.canvas.width = displayWidth;
    ctx.canvas.height = displayHeight;
  }

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
};

export const createFixedStepper = (stepMs: number, maxSubSteps = 5) => {
  let lastTime = 0;
  let accumulator = 0;

  return (time: number, onStep: (deltaSeconds: number) => void): void => {
    if (lastTime === 0) {
      lastTime = time;
      return;
    }

    const frameMs = Math.min(time - lastTime, stepMs * maxSubSteps);
    lastTime = time;
    accumulator += frameMs;

    let steps = 0;
    while (accumulator >= stepMs && steps < maxSubSteps) {
      onStep(stepMs / 1000);
      accumulator -= stepMs;
      steps += 1;
    }
  };
};

/**
 * A 2D coordinate representing a position in the game world.
 */
export interface Position {
  x: number;
  y: number;
}

/**
 * An entity within the game.
 */
export interface Entity extends Position {
  id: string;
  type: string;
  width: number;
  height: number;
  vx: number;
  vy: number;
  [key: string]: any; // Allow flexible properties
}

/**
 * The current phase of the game.
 */
export type GamePhase =
  | 'START'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'VICTORY'
  | 'LEVEL_COMPLETE';

/**
 * The overall state of the game.
 */
export interface GameState {
  status: GamePhase;
  score: number;
  level: number;
  timer?: number;
  moves?: number;
  lives?: number;
  [key: string]: any; // Allow flexible properties
}

/**
 * The music track to be used in the game.
 */
export interface MusicTrack {
  name: string;
  url: string;
  description: string;
}

declare global {
  interface Window {
    PlaygroundSDK: any;
  }
}

/**
 * Configuration for a sprite sheet.
 */
export interface SpriteConfig {
  url: string;
  frameWidth?: number;
  frameHeight?: number;
  frameCount?: number;
}

/**
 * Preloads all assets defined in the manifest.
 * Returns a dictionary of loaded images (keyed by manifest ID) and a loading state.
 *
 * WARNING: Generated sprites already have transparent backgrounds removed server-side.
 * Do not run client-side `ctx.getImageData()` loops to strip backgrounds. If you ever
 * call `ctx.getImageData()`, wrap it in `try / catch` and fall back to raw `ctx.drawImage()`
 * in case an external asset fell back to `no-cors` loading.
 */
export function useAssets(manifest: Record<string, string>) {
  const [assets, setAssets] = useState<Record<string, HTMLImageElement | null>>(
    {},
  );
  const [isReady, setIsReady] = useState(false);

  // Stringify the manifest to prevent infinite re-renders if an inline object is passed
  const manifestStr = JSON.stringify(manifest);

  useEffect(() => {
    let cancelled = false;
    const currentManifest = JSON.parse(manifestStr) as Record<string, string>;
    const urls = Object.entries(currentManifest);
    if (urls.length === 0) {
      setIsReady(true);
      return;
    }

    let loadedCount = 0;
    let nextIdx = 0;
    const maxConcurrent = 6;
    const loadedAssets: Record<string, HTMLImageElement | null> = {};

    const markDone = (id: string, img: HTMLImageElement | null) => {
      if (cancelled) return;
      loadedAssets[id] = img;
      loadedCount++;
      if (loadedCount === urls.length) {
        setAssets(loadedAssets);
        setIsReady(true);
      } else {
        pump();
      }
    };

    const loadSingle = (
      id: string,
      url: string,
      attempt: number,
      useCors: boolean,
    ) => {
      if (cancelled) return;
      const img = new Image();
      if (useCors) {
        img.crossOrigin = 'anonymous';
      } else {
        img.removeAttribute('crossorigin');
      }
      img.onload = () => {
        markDone(id, img);
      };
      img.onerror = () => {
        if (cancelled) return;
        if (useCors) {
          // Retry on a brand-new HTMLImageElement without crossOrigin so Blink
          // never suppresses re-fetch or strips Corp SSO cookies.
          loadSingle(id, url, attempt + 1, false);
          return;
        }
        if (attempt < 3) {
          const delayMs = attempt === 1 ? 120 : 350;
          setTimeout(() => loadSingle(id, url, attempt + 1, false), delayMs);
          return;
        }
        console.warn(`[AssetPreloader] Failed to load asset: ${id} at ${url}`);
        markDone(id, null);
      };
      img.src = url;
    };

    const pump = () => {
      while (
        !cancelled &&
        nextIdx < urls.length &&
        nextIdx - loadedCount < maxConcurrent
      ) {
        const [id, url] = urls[nextIdx++];
        const useCors = !isCorpSsoHostUrl(url);
        loadSingle(id, url, 0, useCors);
      }
    };

    pump();
    return () => {
      cancelled = true;
    };
  }, [manifestStr]);

  return {assets, isReady};
}

function isCorpSsoHostUrl(url: string): boolean {
  try {
    const resolved = new URL(
      url,
      typeof window !== 'undefined'
        ? window.location.href
        : 'https://localhost/',
    );
    const host = resolved.hostname.toLowerCase();
    return (
      host.endsWith('.corp.google.com') ||
      host.endsWith('.corp.googleusercontent.com') ||
      host.endsWith('.googleplex.com')
    );
  } catch {
    return false;
  }
}

/**
 * Safely draws an entire image asset on the canvas. If the asset failed to load,
 * falls back to rendering a primitive geometric shape to prevent crashing.
 *
 * Note: Draws from top-left (consistent with standard Canvas drawImage).
 *
 * WARNING: This draws the WHOLE source image (5-arg drawImage) and does not support
 * frame extraction. For animated spritesheets, use the `html-sprite-renderer` skill
 * (`SpriteRenderer` class) instead.
 */
export function drawAsset(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  fallbackDraw: (ctx: CanvasRenderingContext2D) => void,
) {
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, x, y, w, h);
  } else {
    fallbackDraw(ctx);
  }
}

/**
 * Robust background drawing function.
 * If a background image is provided, it draws it covering the full canvas width and height.
 * If camera coordinates are provided, it can optionally do parallax scrolling.
 * If the image fails to load, it falls back to a solid color.
 */
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement | null | undefined,
  canvasWidth: number,
  canvasHeight: number,
  fallbackColor = '#222222',
  camX = 0,
  camY = 0,
): void {
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    if (camX === 0 && camY === 0) {
      ctx.drawImage(bgImg, 0, 0, canvasWidth, canvasHeight);
      return;
    }
    // Seamless mirrored ping-pong parallax wrapping (`2 * W` / `2 * H` period)
    // guarantees C0 pixel continuity at every horizontal/vertical wrap boundary.
    const parallaxFactor = 0.5;
    const periodW = canvasWidth * 2;
    const periodH = canvasHeight * 2;
    const bgX = (((camX * parallaxFactor) % periodW) + periodW) % periodW;
    const bgY = (((camY * parallaxFactor) % periodH) + periodH) % periodH;

    const rowIndices = camY === 0 ? [0] : [0, 1, 2];
    const colIndices = camX === 0 ? [0] : [0, 1, 2];

    for (const rIdx of rowIndices) {
      const dy = Math.round(-bgY + rIdx * canvasHeight);
      if (dy >= canvasHeight || dy + canvasHeight <= 0) continue;
      const flipY = rIdx % 2 === 1;
      for (const cIdx of colIndices) {
        const dx = Math.round(-bgX + cIdx * canvasWidth);
        if (dx >= canvasWidth || dx + canvasWidth <= 0) continue;
        const flipX = cIdx % 2 === 1;
        const drawW = canvasWidth + 1;
        const drawH = canvasHeight + 1;
        if (!flipX && !flipY) {
          ctx.drawImage(bgImg, dx, dy, drawW, drawH);
        } else {
          ctx.save();
          ctx.translate(dx + (flipX ? drawW : 0), dy + (flipY ? drawH : 0));
          ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
          ctx.drawImage(bgImg, 0, 0, drawW, drawH);
          ctx.restore();
        }
      }
    }
  } else {
    // Fallback to solid color
    ctx.fillStyle = fallbackColor;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
  }
}

const MOBILE_MAX_WIDTH_PX = 768;
const MOBILE_LANDSCAPE_MAX_WIDTH_PX = 960;
const MOBILE_LANDSCAPE_MAX_HEIGHT_PX = 540;

function computeIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const ua =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );
  const isIpadOs =
    /Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const hasTouch =
    (navigator.maxTouchPoints ?? 0) > 0 || 'ontouchstart' in window;
  const touchPhoneLandscape =
    hasTouch &&
    window.innerWidth <= MOBILE_LANDSCAPE_MAX_WIDTH_PX &&
    window.innerHeight <= MOBILE_LANDSCAPE_MAX_HEIGHT_PX;
  const small = window.innerWidth < MOBILE_MAX_WIDTH_PX;
  return ua || isIpadOs || coarsePointer || touchPhoneLandscape || small;
}

/**
 * Detects mobile/touch devices, including landscape phone viewports in
 * Chrome DevTools touch emulation without activating on full-size touch
 * laptops. Reacts to viewport resize, orientation changes, and DevTools
 * touch-emulation media query changes.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(computeIsMobile);

  useEffect(() => {
    const update = () => {
      setIsMobile(computeIsMobile());
    };
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const mql =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)')
        : null;
    mql?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      mql?.removeEventListener?.('change', update);
    };
  }, []);

  return isMobile;
}

/**
 * Tracks whether the document is visible (`!document.hidden`) so render loops,
 * physics, and post-processing can sleep while the tab or WebView is hidden.
 */
export function usePageVisibility(): boolean {
  const [visible, setVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      setVisible(!document.hidden);
    };
    const handlePageHide = () => {
      setVisible(false);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (typeof window !== 'undefined') {
      window.addEventListener('pageshow', handleVisibilityChange);
      window.addEventListener('pagehide', handlePageHide);
    }
    handleVisibilityChange();
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (typeof window !== 'undefined') {
        window.removeEventListener('pageshow', handleVisibilityChange);
        window.removeEventListener('pagehide', handlePageHide);
      }
    };
  }, []);

  return visible;
}
