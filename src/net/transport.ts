/** Por dónde viajan los mensajes. El juego no sabe si es MQTT o la memoria (pruebas). */
export interface Transport {
  publish(topic: string, data: Uint8Array): void;
  subscribe(topic: string, fn: (data: Uint8Array) => void): void;
  onStatus(fn: (online: boolean) => void): void;
  /** Comprueba que la conexión sigue viva y, si no, la rehace (al volver de segundo plano). */
  check(): void;
  close(): void;
}

/** Servidor en memoria: une varios dispositivos dentro de una misma prueba. */
export class MemoryBroker {
  private subs = new Set<{ topic: string; fn: (d: Uint8Array) => void }>();
  /** Todo lo que ha pasado por el servidor, para comprobar que va cifrado. */
  readonly traffic: { topic: string; data: Uint8Array }[] = [];

  connect(): Transport & { drop: (off: boolean) => void; mute: (on: boolean) => void } {
    const mine: { topic: string; fn: (d: Uint8Array) => void }[] = [];
    let off = false;
    let silent = false;
    let status: (o: boolean) => void = () => undefined;
    return {
      publish: (topic, data) => {
        if (off || silent) return;
        this.traffic.push({ topic, data });
        for (const s of [...this.subs]) if (s.topic === topic) queueMicrotask(() => s.fn(data));
      },
      subscribe: (topic, fn) => {
        const s = { topic, fn: (d: Uint8Array) => void (off || fn(d)) };
        mine.push(s);
        this.subs.add(s);
      },
      onStatus: (fn) => {
        status = fn;
        queueMicrotask(() => fn(!off));
      },
      drop: (v) => {
        off = v;
        status(!v);
      },
      // Como un móvil en segundo plano: recibe, pero sus temporizadores no envían nada.
      mute: (on) => void (silent = on),
      check: () => undefined,
      close: () => mine.forEach((s) => this.subs.delete(s)),
    };
  }
}
