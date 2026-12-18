import { Icon } from './Icon.tsx'
interface Props {
  index: number; lastIndex: number; playing: boolean; speed: number; disabled: boolean
  onToggle: () => void; onSeek: (index: number) => void; onSpeed: (speed: number) => void; onReset: () => void
}
export function PlaybackControls({ index, lastIndex, playing, speed, disabled, onToggle, onSeek, onSpeed, onReset }: Props) {
  return <section className="playback-panel" aria-label="Playback controls">
    <div className="playback-main">
      <button className="play-button" disabled={disabled} onClick={onToggle}><Icon name={playing ? 'pause' : 'play'} />{playing ? 'Pause' : index >= lastIndex && lastIndex > 0 ? 'Replay' : 'Run algorithm'}</button>
      <div className="step-controls">
        <button className="icon-button" aria-label="Previous step" title="Previous step" onClick={() => onSeek(index - 1)} disabled={disabled || index === 0}><Icon name="back" /></button>
        <button className="icon-button" aria-label="Next step" title="Next step" onClick={() => onSeek(index + 1)} disabled={disabled || index >= lastIndex}><Icon name="next" /></button>
        <button className="icon-button" aria-label="Reset playback" title="Reset playback" onClick={onReset} disabled={disabled}><Icon name="reset" /></button>
      </div><div className="playback-spacer" />
      <label className="speed-control">Speed <select value={speed} onChange={event => onSpeed(Number(event.target.value))}><option value="0.5">0.5×</option><option value="1">1×</option><option value="1.5">1.5×</option><option value="2">2×</option><option value="4">4×</option></select></label>
    </div>
    <div className="timeline"><input aria-label="Execution step" type="range" min="0" max={lastIndex} value={index} disabled={disabled} onChange={event => onSeek(Number(event.target.value))} style={{ background: `linear-gradient(to right, var(--green) ${lastIndex ? index / lastIndex * 100 : 0}%, #e6ebe6 0%)` }} /><span>Step {disabled ? 0 : index + 1} <span className="text-muted">/ {disabled ? 0 : lastIndex + 1}</span></span></div>
  </section>
}
