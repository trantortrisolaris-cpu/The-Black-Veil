import { useEffect, useState } from 'react';
import { useGame } from '../../app/store';
import { VoiceDownload } from '../../components/VoiceDownload';
import { Sheet } from '../../components/Sheet';
import { recordingsAvailable } from '../../services/recordings';
import { assignVoices, openVoiceInstall, previewVoice, recordedVoice, setRecordedVoice, setVoiceFor, spanishVoices, type DeviceVoice } from '../../services/voice';
import { Capacitor } from '@capacitor/core';

/** Reparto de voces: qué voz instalada usa cada papel en este dispositivo. */
export function VoiceCastSheet({ onClose }: { onClose: () => void }) {
  const { game, campaign } = useGame();
  const [voices, setVoices] = useState<DeviceVoice[] | null>(null);
  const [version, setVersion] = useState(0);
  const [recorded, setRecorded] = useState(recordedVoice);

  useEffect(() => {
    void spanishVoices().then(setVoices);
  }, []);

  // version fuerza el recálculo tras cambiar una preferencia.
  const assigned = voices ? assignVoices(campaign.cast, voices) : {};
  void version;

  return (
    <Sheet title="Voces del reparto" onClose={onClose}>
      {recordingsAvailable() && (
        <>
          <div className="row" style={{ marginBottom: 8 }}>
            <button className={`chip ${recorded ? 'on' : ''}`} onClick={() => { setRecordedVoice(true); setRecorded(true); }}>Voces grabadas</button>
            <button className={`chip ${!recorded ? 'on' : ''}`} onClick={() => { setRecordedVoice(false); setRecorded(false); }}>Voz del móvil</button>
          </div>
          <p className="small muted">
            {recorded
              ? 'La narración está grabada, con una voz para cada personaje. La voz del móvil solo dice lo que no está grabado, como los nombres que inventéis.'
              : 'Todo lo lee la voz del sistema.'}
          </p>
          {recorded && <VoiceDownload />}
        </>
      )}
      {recorded && (
        <div className="stack" style={{ marginBottom: 16 }}>
          {campaign.cast.map((role) => (
            <div key={role.id} className="row" style={{ flexWrap: 'nowrap' }}>
              <div style={{ flex: 1 }}>
                <strong>{role.name}</strong>
                <div className="small muted">{role.description}</div>
              </div>
              <button className="btn small" onClick={() => void previewVoice(role, assigned[role.id], game.settings.voiceSpeed)}>▶ Probar</button>
            </div>
          ))}
        </div>
      )}
      {!recorded && voices === null && <p className="muted">Buscando las voces instaladas…</p>}
      {!recorded && voices && voices.length === 0 && (
        <div className="card">
          <p>Este dispositivo no tiene voces en español instaladas, o no las ofrece a la aplicación.</p>
          {Capacitor.isNativePlatform() ? (
            <button className="btn primary block" onClick={() => void openVoiceInstall()}>
              Instalar voces en español
            </button>
          ) : (
            <p className="small muted">En Android: Ajustes → Sistema → Idioma → Salida de texto a voz → Google → Instalar datos de voz → Español (España).</p>
          )}
        </div>
      )}
      {!recorded && voices && voices.length > 0 && (
        <>
          <p className="small muted">
            Hay {voices.length} {voices.length === 1 ? 'voz' : 'voces'} en español. Cada papel tiene además su propio tono, ritmo y emoción. La app elige
            primero las voces de alta calidad.
          </p>
          <details className="card" style={{ marginBottom: 12 }}>
            <summary><strong>Cómo conseguir voces más naturales (gratis)</strong></summary>
            <ol className="small">
              <li>Ajustes de Android → Sistema → Idioma → <em>Salida de texto a voz</em>.</li>
              <li>Motor preferido: <em>Servicios de voz de Google</em>. Toca el engranaje → <em>Instalar datos de voz</em> → <em>Español (España)</em>.</li>
              <li>Descarga todas las voces (I, II, III, IV…): así cada personaje tendrá una distinta.</li>
              <li>Con conexión a internet, Google usa sus voces «de red», más humanas; sin conexión, la app usa las locales.</li>
            </ol>
            {Capacitor.isNativePlatform() && (
              <button className="btn small block" onClick={() => void openVoiceInstall()}>
                Abrir la instalación de voces
              </button>
            )}
          </details>
          <div className="stack">
            {campaign.cast.map((role) => (
              <div key={role.id} className="card" style={{ marginBottom: 0 }}>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <div style={{ flex: 1 }}>
                    <strong>{role.name}</strong>
                    <div className="small muted">{role.description}</div>
                  </div>
                  <button className="btn small" onClick={() => void previewVoice(role, assigned[role.id], game.settings.voiceSpeed)}>
                    ▶ Probar
                  </button>
                </div>
                <select
                  className="voice-select"
                  value={assigned[role.id]?.uri ?? ''}
                  onChange={(e) => {
                    setVoiceFor(role.id, e.target.value || null);
                    setVersion((v) => v + 1);
                  }}
                >
                  {voices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.name} ({v.lang}){v.gender ? ` · ${v.gender === 'f' ? 'femenina' : 'masculina'}` : ''}{v.quality >= 3 ? ' · alta calidad' : ''}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </>
      )}
    </Sheet>
  );
}
