/** Una mesa simulada: tableta que dirige sola, reloj de mentira y jugadores que piden cosas. */
import { settle, resume, type Context, type Interpreter } from '../src/engine/director';
import type { Campaign } from '../src/engine/narrative/campaign';
import { diceNeeded } from '../src/engine/rules/dice';
import { GameStateSchema, type GameState } from '../src/engine/state/schema';
import { applyPlayerIntent } from '../src/engine/table/intents';
import { boardView, playerView, type PlayerView } from '../src/engine/table/views';

export class Sim {
  now = 1_000_000;
  spoken = 0;
  /** Todo lo que ha sonado por el altavoz, en orden. */
  heard: string[] = [];
  /** Lo que ha enseñado el tablero. */
  shown: string[] = [];
  present: string[];
  /** Número que saca cada jugador. */
  die = 30;
  /** Si es false, nadie contesta a tiradas ni sobres. */
  answering = true;
  interpret?: Interpreter;
  private answered: GameState | null = null;
  private asked: string[] = [];
  private seen: GameState | null = null;
  private cueAt = 0;
  private cue = 0;

  constructor(
    public state: GameState,
    public campaign: Campaign,
  ) {
    this.present = state.investigators.map((i) => i.id);
    this.state = {
      ...state,
      settings: { ...state.settings, director: 'app' },
      table: { ...state.table, seats: Object.fromEntries(state.players.map((p) => [`d-${p.id}`, p.id])) },
    };
  }

  ctx(): Context {
    return { now: this.now, spoken: this.spoken, present: this.present, rng: () => 0.5, interpret: this.interpret };
  }
  device(id: string): string {
    return `d-${this.state.investigators.find((i) => i.id === id)!.playerId}`;
  }
  view(id: string): PlayerView {
    return playerView(this.state, this.campaign, this.device(id));
  }
  send(id: string, intent: unknown): void {
    this.state = applyPlayerIntent(this.state, this.campaign, this.device(id), intent, this.interpret);
  }

  private settle(): void {
    this.state = settle(this.state, this.campaign, this.ctx());
    if (this.state === this.seen) return;
    this.seen = this.state;
    const c = this.state.table.cue;
    if (c && c.n !== this.cue) {
      this.cue = c.n;
      this.cueAt = this.now;
      this.heard.push(...c.speech.map((x) => x.text));
    }
    const st = JSON.stringify(boardView(this.state, this.campaign).stage);
    if (this.shown.at(-1) !== st) this.shown.push(st);
  }

  /** Pasa un segundo. */
  tick(): void {
    this.now += 1000;
    // Hablar cuesta tiempo: el reproductor avisa al terminar.
    const c = this.state.table.cue;
    if (c && this.now - this.cueAt >= 500 + c.speech.reduce((n, x) => n + x.text.length, 0) * 60) this.spoken = c.n;
    // Si nada ha cambiado desde el segundo anterior, no hay nada nuevo que contestar ni que mirar.
    if (this.answering && (this.state !== this.answered || this.present !== this.asked)) {
      for (const id of this.present) this.answer(id);
      this.answered = this.state;
      this.asked = this.present;
    }
    this.settle();
  }
  /** Lo que hace cualquiera cuando su móvil se lo pide. */
  answer(id: string): void {
    const v = this.view(id);
    for (const m of v.messages) if (!m.delivered) this.send(id, { t: 'abrir', message: m.id });
    for (const r of v.rolls) if (!r.result) this.send(id, { t: 'tirar', roll: r.id, stat: r.stats[0], rolls: Array.from({ length: diceNeeded(r.modifier) }, () => this.die) });
    for (const x of v.checks) this.send(id, { t: 'estabilidad', check: x.id, rolls: [this.die] });
    if (this.view(id).reaction) this.send(id, { t: 'reaccion', id: null });
  }
  run(seconds: number): void {
    for (let i = 0; i < seconds; i++) this.tick();
  }
  /** Deja pasar el tiempo hasta que ocurra algo. */
  until(ok: () => boolean, max = 900, what = ''): void {
    for (let i = 0; i < max; i++) {
      if (ok()) return;
      this.tick();
    }
    throw new Error(`No ha ocurrido: ${what || ok.toString()} (${this.state.campaign.beatId}, ${JSON.stringify(this.state.table.director.current)})`);
  }
  /** Silencio en la mesa y nada pendiente. */
  calm(): void {
    this.until(() => {
      const d = this.state.table.director;
      return !d.current && !d.queue.length && !d.next && !this.state.table.requests.length && !this.state.table.suggestions.length && !this.state.pendingChecks.length;
    });
  }
  /** Se cierra la tableta y se vuelve a abrir más tarde: solo queda lo guardado. */
  reload(away = 3_600_000): void {
    this.state = GameStateSchema.parse(JSON.parse(JSON.stringify(this.state)));
    this.now += away;
    this.spoken = 0;
    this.state = resume(this.state, this.now);
    this.settle();
  }
  get beat(): string {
    return this.state.campaign.beatId;
  }
}
