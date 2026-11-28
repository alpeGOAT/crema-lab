interface SoundToggleProps {
  enabled: boolean;
  playing: boolean;
  onToggle: () => void;
}

/** Mute switch under the machine; the equalizer bars move while the machine is making sound. */
export function SoundToggle({ enabled, playing, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute machine sounds' : 'Turn machine sounds on'}
      className="mx-auto mt-5 flex items-center gap-2.5 rounded-full border border-oat-line bg-oat px-4 py-2 font-mono text-[12px] tracking-[0.06em] text-ink-soft uppercase transition-colors hover:border-ink/40 hover:text-ink"
    >
      <span aria-hidden="true" className={`sound-bars ${playing ? 'is-playing' : ''}`}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={enabled ? 'bg-brand' : 'bg-oat-line'} />
        ))}
      </span>
      {enabled ? 'Sound on' : 'Sound off'}
    </button>
  );
}
