import { useEffect, useState } from 'react';
import { useGame } from '../../app/store';
import { Sheet } from '../../components/Sheet';
import { assignVoices, openVoiceInstall, previewVoice, setVoiceFor, spanishVoices, type DeviceVoice } from '../../services/voice';
import { Capacitor } from '@capacitor/core';

/** Reparto de voces: qué voz instalada usa cada papel en este dispositivo. */
export function VoiceCastSheet({ onClose }: { onClose: () => void }) {
  const { game, campaign } = useGame();
  const [voices, setVoices] = useState<DeviceVoice[] | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    void spanishVoices().then(setVoices);
  }, []);

  // version fuerza el recálculo tras cambiar una preferencia.
  const assigned = voices ? assignVoices(campaign.cast, voices) : {};
  void version;

  return (
    <Sheet title="Voces del reparto" onClose={onClose}>
      {voices === null && <p className="muted">Buscando las voces instaladas…</p>}
      {voices && voices.length === 0 && (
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
      {voices && voices.length > 0 && (
        <>
          <p className="small muted">
            Hay {voices.length} {voices.length === 1 ? 'voz' : 'voces'} en español. Cada papel tiene además su propio tono y ritmo. Para más variedad, instala más
            voces de Google en Ajustes de Android.
          </p>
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
                      {v.name} ({v.lang}){v.gender ? ` · ${v.gender === 'f' ? 'femenina' : 'masculina'}` : ''}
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
