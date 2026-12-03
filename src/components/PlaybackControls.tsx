import { formatStepLabel } from "../visualization/player";

interface PlaybackControlsProps {
  step: number;
  totalSteps: number;
  isPlaying: boolean;
  disabled: boolean;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onSeek: (step: number) => void;
}

/** Playback strip beneath the graph canvas. ADR-0008. */
export function PlaybackControls({
  step,
  totalSteps,
  isPlaying,
  disabled,
  onPlayPause,
  onStepBack,
  onStepForward,
  onSeek,
}: PlaybackControlsProps) {
  return (
    <div className="playback" role="group" aria-label="Playback controls">
      <button
        type="button"
        className="playback__button"
        onClick={onStepBack}
        disabled={disabled || step <= 0}
        title="Previous step (←)"
        aria-label="Previous step"
      >
        ⏮
      </button>
      <button
        type="button"
        className="playback__button playback__button--play"
        onClick={onPlayPause}
        disabled={disabled}
        title="Play or pause (Space)"
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? "❚❚" : "▶"}
      </button>
      <button
        type="button"
        className="playback__button"
        onClick={onStepForward}
        disabled={disabled || step >= totalSteps}
        title="Next step (→)"
        aria-label="Next step"
      >
        ⏭
      </button>
      <input
        className="playback__scrubber"
        type="range"
        min={0}
        max={Math.max(totalSteps, 0)}
        step={1}
        value={step}
        onChange={(event) => onSeek(Number(event.target.value))}
        disabled={disabled}
        aria-label="Scrub through steps"
      />
      <span className="playback__label">{formatStepLabel(step, totalSteps)}</span>
    </div>
  );
}
