/**
 * Servidor de salas propio (MQTT sobre WebSocket) para pruebas o para jugar en
 * una red sin internet: `npm run broker` y abrir el juego con
 * `?servidor=ws://<ip-de-este-equipo>:9001` en todos los dispositivos.
 */
import { Aedes } from 'aedes';
import { createServer } from 'aedes-server-factory';

const port = Number(process.env.PORT ?? 9001);
const broker = await Aedes.createBroker();
createServer(broker, { ws: true }).listen(port, () => console.log(`Servidor de salas en ws://localhost:${port}`));
