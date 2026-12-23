/**
 * Transporte MQTT sobre WebSocket seguro, con servidores públicos y gratuitos.
 *
 * La primera letra del código de sala dice qué servidor se usa, así que los
 * jugadores solo tienen que escribir el código. Si uno no responde, el máster
 * abre la sala en el siguiente.
 */
import mqtt from 'mqtt';
import type { Transport } from './transport';

export const BROKERS: { letter: string; url: string }[] = [
  { letter: 'A', url: 'wss://broker.emqx.io:8084/mqtt' },
  { letter: 'B', url: 'wss://broker.hivemq.com:8884/mqtt' },
  { letter: 'C', url: 'wss://test.mosquitto.org:8081/mqtt' },
];

const OVERRIDE = 'tbv:servidor';
/** Servidor propio (también lo usan las pruebas): `?servidor=ws://…` se recuerda en el dispositivo. */
export function customBroker(): string | null {
  try {
    const q = new URLSearchParams(location.search).get('servidor');
    if (q !== null) {
      if (/^wss?:\/\//.test(q)) localStorage.setItem(OVERRIDE, q);
      else localStorage.removeItem(OVERRIDE);
    }
    return localStorage.getItem(OVERRIDE);
  } catch {
    return null;
  }
}

export function brokerFor(code: string): string {
  const own = customBroker();
  if (own) return own;
  const b = BROKERS.find((x) => x.letter === code[0]);
  if (!b) throw new Error('Ese código no es de una sala de The Black Veil.');
  return b.url;
}

/** Sin letras ni cifras que se confundan (0/O, 1/I/L…). */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

export function normalizeCode(t: string): string {
  return t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);
}

export function newCode(letter: string): string {
  const max = 256 - (256 % ALPHABET.length);
  let out = letter;
  while (out.length < CODE_LENGTH) {
    const b = crypto.getRandomValues(new Uint8Array(1))[0]!;
    if (b < max) out += ALPHABET[b % ALPHABET.length];
  }
  return out;
}

export function connectMqtt(url: string): Transport {
  const handlers = new Map<string, ((d: Uint8Array) => void)[]>();
  const client = mqtt.connect(url, {
    clientId: `tbv_${Math.random().toString(36).slice(2, 12)}`,
    clean: true,
    keepalive: 20,
    reconnectPeriod: 1000,
    connectTimeout: 9000,
    // Lo que se envía sin conexión no se guarda: al volver, cada dispositivo pide su estado.
    queueQoSZero: false,
  });
  let status: (o: boolean) => void = () => undefined;
  client.on('connect', () => status(true));
  client.on('close', () => status(false));
  client.on('error', () => undefined);
  client.on('message', (topic, data) => handlers.get(topic)?.forEach((fn) => fn(new Uint8Array(data))));
  return {
    publish: (topic, data) => {
      if (client.connected) client.publish(topic, data as never, { qos: 1 });
    },
    subscribe: (topic, fn) => {
      handlers.set(topic, [...(handlers.get(topic) ?? []), fn]);
      client.subscribe(topic, { qos: 1 });
    },
    onStatus: (fn) => {
      status = fn;
      if (client.connected) fn(true);
    },
    check: () => {
      // Tras dormir, el móvil puede creer que sigue conectado a un enlace muerto.
      if (!client.connected) return;
      const dead = setTimeout(() => client.stream.destroy(), 3000);
      client.publish(`tbv1/eco/${client.options.clientId}`, '1', { qos: 1 }, () => clearTimeout(dead));
    },
    close: () => void client.end(true),
  };
}

/** ¿Responde este servidor? Se usa al abrir una sala. */
export function probe(url: string, ms = 7000): Promise<boolean> {
  return new Promise((resolve) => {
    const c = mqtt.connect(url, { reconnectPeriod: 0, connectTimeout: ms });
    const end = (ok: boolean) => {
      clearTimeout(t);
      c.end(true);
      resolve(ok);
    };
    const t = setTimeout(() => end(false), ms);
    c.on('connect', () => end(true));
    c.on('error', () => end(false));
    c.on('close', () => end(false));
  });
}

/** Elige servidor para una sala nueva y devuelve su código. */
export async function createCode(): Promise<string> {
  if (customBroker()) return newCode('Z');
  // Se prueban a la vez y se prefiere el primero de la lista que conteste.
  const ok = BROKERS.map((b) => probe(b.url));
  for (const [i, p] of ok.entries()) if (await p) return newCode(BROKERS[i]!.letter);
  throw new Error('No hay conexión con ningún servidor de salas. Comprueba internet e inténtalo de nuevo.');
}
