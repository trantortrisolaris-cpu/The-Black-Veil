import type { Settings } from '../engine/state/schema';

/** Lo que suena en la mesa, por separado: general, música, ambiente y voz. Lo usan la tableta y el móvil del máster. */
export function SoundMixer({ settings: s, set }: { settings: Settings; set: (p: Partial<Settings>) => void }) {
  const toggle = (label: string, on: boolean, p: Partial<Settings>) => <button className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set(p)}>{label}: {on ? 'sí' : 'no'}</button>;
  const slider = (label: string, value: number, change: (n: number) => Partial<Settings>, o: { min?: number; max?: number; off?: boolean } = {}) => (
    <label className="field" style={{ marginTop: 10, opacity: o.off ? 0.45 : 1 }}>
      <span>{label}</span>
      <input type="range" min={o.min ?? 0} max={o.max ?? 1} step={0.05} value={value} disabled={o.off} onChange={(e) => set(change(Number(e.target.value)))} style={{ width: '100%' }} />
    </label>
  );
  return (
    <>
      <div className="row">
        {toggle('Sonido', s.sound, { sound: !s.sound })}
        {toggle('Música', s.music, { music: !s.music })}
        {toggle('Ambiente', s.ambience, { ambience: !s.ambience })}
        {toggle('Voz', s.voice, { voice: !s.voice })}
      </div>
      {slider('Volumen general de música y ambiente', s.volume, (volume) => ({ volume }), { off: !s.sound })}
      {slider('Música', s.musicVolume, (musicVolume) => ({ musicVolume }), { off: !s.sound || !s.music })}
      {slider('Ambiente (lluvia, reloj, fuego…)', s.ambienceVolume, (ambienceVolume) => ({ ambienceVolume }), { off: !s.sound || !s.ambience })}
      {slider('Velocidad de la narración', s.voiceSpeed, (voiceSpeed) => ({ voiceSpeed }), { min: 0.7, max: 1.3 })}
    </>
  );
}
