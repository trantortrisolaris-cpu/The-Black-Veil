import { useStore } from '../../app/store';

export function HelpScreen() {
  const { go } = useStore();
  return (
    <div className="screen">
      <button className="btn ghost small" onClick={() => go('inicio')}>‹ Volver</button>
      <h1 style={{ marginTop: 16 }}>Cómo se juega</h1>
      <p>
        <strong>The Black Veil</strong> es un juego de rol de mesa para un máster y de 3 a 6 jugadores. Hacen falta una pantalla en el centro (tableta, móvil u ordenador), el
        móvil del máster y uno por jugador, todos con internet.
      </p>
      <h3>Montar la mesa</h3>
      <ol className="steps">
        <li>El máster toca «Dirigir una partida». Aparecen un código y un QR.</li>
        <li>La tableta del centro entra con ese código como «El tablero».</li>
        <li>Cada jugador escanea el QR (o escribe el código), pone su nombre y elige investigador.</li>
      </ol>
      <h3>Un turno cualquiera</h3>
      <ol className="steps">
        <li>El máster narra, o deja que narre el tablero, y pregunta: «¿Qué hacéis?».</li>
        <li>Cada jugador mueve su ficha y pide lo que quiere hacer desde su móvil, o lo dice en voz alta.</li>
        <li>El máster lo concede, pide una tirada o dice que no. El guion le propone qué ocurre; él decide.</li>
        <li>Lo que descubres aparece solo en tu móvil. Enseñarlo, contarlo a medias o callarlo es cosa tuya.</li>
      </ol>
      <h3>Los secretos</h3>
      <p>
        El máster puede escribir a un solo jugador, enseñarle una imagen que nadie más ve o hacer que le suene el móvil. Cuando alguien recibe un secreto, vibran todos los móviles: nadie
        sabe a quién le ha tocado de verdad.
      </p>
      <h3>Las tiradas</h3>
      <p>
        Se lanza 1d100 (dos dados de diez: decenas y unidades; 00 = 100). Si sale igual o menos que tu habilidad, lo consigues. Un quinto o menos (o un 01) es un <em>crítico</em>. Un 00
        —o 96–00 con una habilidad inferior a 50— es una <em>pifia</em>. Con <em>ventaja</em> se tiran dos y vale el menor; con <em>penalización</em>, el mayor.
      </p>
      <h3>La Estabilidad</h3>
      <p>Lo imposible desgasta. Cuando el máster lo pida, tira contra tu Estabilidad. Si pierdes mucha de golpe, eliges cómo reacciona tu personaje: nadie te quita el control.</p>
      <h3>Si alguien se desconecta</h3>
      <p>
        No se pierde nada: la partida vive en el móvil del máster y se guarda sola. Al volver a entrar, cada uno sigue donde estaba. Si a alguien se le acaba la batería, puede entrar desde
        otro móvil y el máster le devuelve su silla.
      </p>
    </div>
  );
}
