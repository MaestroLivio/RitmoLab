export default function TempoControl({ tempo, baseBpm, onChange, disabled, min=50, max=Math.floor(baseBpm*1.5) }) {
  const percent = Math.round(100 * tempo / baseBpm);
  return (
    <div className="pieces-tempo">
      <label>
        Tempo
        <input type="range" min={Math.min(min,baseBpm)} max={max} step="1" value={tempo}
          disabled={disabled} onChange={event => onChange(Number(event.target.value))}
          aria-label="Tempo di prova in battiti al minuto" aria-valuetext={`${tempo} BPM, ${percent}%`} />
      </label>
      <output>{tempo} BPM · {percent}%</output>
      <button type="button" disabled={disabled || tempo === baseBpm}
        aria-label={`Ripristina il tempo originale: ${baseBpm} BPM`} onClick={() => onChange(baseBpm)}>
        ↺ 100%
      </button>
    </div>
  );
}
