import { useStore } from '../../app/store';

export function HelpScreen() {
  const { go } = useStore();
  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Cómo se juega</h1>
      <p>
        <strong>The Black Veil</strong> es un juego de rol presencial para 3–6 personas. El móvil hace de máster: narra, presenta documentos,
        pide tiradas y recuerda todo lo que ocurre. Vosotros decidís qué hacen, dicen y sienten vuestros investigadores.
      </p>
      <h3>Las tiradas</h3>
      <p>
        Cuando una acción es incierta, se lanza 1d100 (dos dados de diez caras: decenas y unidades; 00 = 100). Si el resultado es igual o menor
        que el porcentaje de la habilidad, es un éxito. Un quinto de la habilidad o menos (o un 01) es un <em>crítico</em>. Un 00 —o 96–00 con una
        habilidad inferior a 50— es una <em>pifia</em>.
      </p>
      <p>
        Con <em>ventaja</em> se lanzan dos d100 y se queda el menor; con <em>penalización</em>, el mayor. No se acumulan y se cancelan entre sí.
        La app sugiere la habilidad, pero podéis argumentar otro enfoque.
      </p>
      <h3>Las pistas</h3>
      <p>
        Las pistas imprescindibles nunca se pierden por fallar una tirada: el fallo cuesta tiempo, hace ruido o deja sin detalles. El tiempo
        importa: algunas cosas ocurren cuando pasan los minutos.
      </p>
      <h3>Los secretos</h3>
      <p>
        Cada investigador tiene un secreto, un recuerdo incompleto y una pregunta sin resolver. A veces la app tendrá una <em>nota privada</em> para
        alguien: pasad el móvil, leedla a solas y pulsad «Cerrar y devolver». Lo que contéis al grupo es decisión vuestra. Nadie está obligado a
        traicionar a nadie.
      </p>
      <h3>La Estabilidad</h3>
      <p>
        Ante algo perturbador, se tira contra la Estabilidad. Un fallo la reduce. Una pérdida brusca propone una reacción temporal, pero eres tú
        quien decide cómo interpretarla.
      </p>
      <h3>Guardado</h3>
      <p>La partida se guarda sola en el dispositivo tras cada acción. Podéis cerrar la app y continuar otro día.</p>
      <div className="ornament">✦ ✦ ✦</div>
    </div>
  );
}
