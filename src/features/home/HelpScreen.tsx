import { useStore } from '../../app/store';

export function HelpScreen() {
  const { go } = useStore();
  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Cómo se juega</h1>
      <p>
        <strong>The Black Veil</strong> es un juego de rol de mesa para 3 a 6 jugadores. Hacen falta una pantalla en el centro, mejor una tableta, y un móvil por jugador, todos con
        internet. Puede dirigir la aplicación o, si lo preferís, una persona con su propio móvil.
      </p>
      <h3>Montar la mesa</h3>
      <ol className="steps">
        <li>En la tableta, toca «Montar una mesa» y «Abrir la sala». Aparecen un código y un QR.</li>
        <li>Cada jugador escanea el QR (o escribe el código), pone su nombre y elige investigador.</li>
        <li>Con todos dentro, toca «Empezar la partida» y sube el volumen: la tableta cuenta la historia.</li>
      </ol>
      <p>Si dirige una persona, la mesa se abre en su móvil y la tableta entra después con el código, como «El tablero».</p>
      <p>¿Solo quieres probarlo? Elige «En solitario» al montar la mesa: un dispositivo dirige y tú juegas con otro.</p>
      <h3>Un turno cualquiera</h3>
      <ol className="steps">
        <li>El tablero narra lo que tenéis delante.</li>
        <li>Cada jugador mueve su ficha y dice a su móvil lo que hace, o lo toca en la pantalla. No hay turnos: podéis pedir cosas a la vez.</li>
        <li>Si es arriesgado, tu móvil te pide una tirada. El tablero cuenta lo que ocurre, de uno en uno.</li>
        <li>Lo que descubres aparece solo en tu móvil. Enseñarlo, contarlo a medias o callarlo es cosa tuya.</li>
      </ol>
      <h3>Investigar</h3>
      <p>En «Pistas» tienes lo que sabes, las teorías de la mesa y la agenda, con el plano de Londres y lo que ha contado cada personaje. Para proponer una teoría, escríbela o di «Mi teoría es que…». El juego no os dirá si acertáis.</p>
      <h3>Decidir juntos</h3>
      <p>
        Para dar un lugar por terminado o elegir camino, cada uno vota en su móvil. Para terminar hace falta más de la mitad; entre caminos gana el más votado y, si hay empate, el
        que se propuso primero.
      </p>
      <h3>Los secretos</h3>
      <p>
        A un solo jugador le puede llegar un mensaje, una imagen que nadie más ve o una llamada. Cuando alguien recibe un secreto, vibran todos los móviles: nadie
        sabe a quién le ha tocado de verdad.
      </p>
      <h3>Las tiradas</h3>
      <p>
        Se lanza 1d100 (dos dados de diez: decenas y unidades; 00 = 100). Si sale igual o menos que tu habilidad, lo consigues. Un quinto o menos (o un 01) es un <em>crítico</em>. Un 00
        —o 96–00 con una habilidad inferior a 50— es una <em>pifia</em>. Con <em>ventaja</em> se tiran dos y vale el menor; con <em>penalización</em>, el mayor.
      </p>
      <h3>La Estabilidad</h3>
      <p>Lo imposible desgasta. Cuando tu móvil lo pida, tira contra tu Estabilidad. Si pierdes mucha de golpe, eliges cómo reacciona tu personaje: nadie te quita el control.</p>
      <h3>Si alguien se desconecta</h3>
      <p>
        No se pierde nada: la partida vive en la tableta (o en el móvil del máster) y se guarda sola. Si alguien tarda, la historia sigue sin esperarle demasiado. Al volver a entrar, cada uno sigue donde estaba. Si a alguien se le acaba la batería, puede entrar desde
        otro móvil y pedir su silla: se le devuelve desde la tableta.
      </p>
    </div>
  );
}
