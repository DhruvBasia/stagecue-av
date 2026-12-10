import { useShowStore } from '../../store/useShowStore';
import { useUpdateStore } from '../../store/useUpdateStore';
import { CREATOR } from './SettingsModal';

/**
 * The maker's credit, along the bottom of the operator window. It lives on the
 * laptop only: nothing here ever reaches the projector. Clicking it opens the
 * About card in Settings.
 */
export function CreditFooter(): JSX.Element {
  const version = useUpdateStore((s) => s.status?.currentVersion);

  const openAbout = (): void => {
    useShowStore.getState().setPanel('settings');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => document.querySelector('[data-testid="settings-about"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    );
  };

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t border-av-border bg-av-panel px-3 text-[11px] text-av-muted">
      <span className="font-mono">StageCue AV{version ? ` v${version}` : ''}</span>
      <button
        type="button"
        onClick={openAbout}
        className="whitespace-nowrap rounded px-2 py-0.5 hover:bg-av-raised hover:text-av-text"
        title="About StageCue AV"
        data-testid="made-by"
      >
        Made with{' '}
        <span className="align-[-1px] text-[13px] leading-none" aria-label="love">
          ❤️
        </span>{' '}
        by <span className="font-bold text-av-text">{CREATOR.name}</span>{' '}
        <span className="text-av-dim">· {CREATOR.roles.join(' · ')}</span>
      </button>
    </footer>
  );
}
