"""Motor de voz: Chatterbox (español de España) por lotes, en CPU (en bf16 si el procesador tiene AMX).

El paquete original genera de una en una y con atención lenta. Aquí van varias frases a la vez; el
vigilante de alineación del paquete (corta repeticiones y finales alargados) se conserva por frase.
Necesita en MODELS/chatterbox los archivos que lista docs/AUDIO.md.
"""
import logging
import os
import warnings

import torch
import torch.nn.functional as F

warnings.filterwarnings('ignore')
logging.disable(logging.WARNING)
import chatterbox.mtl_tts as M  # noqa: E402
from chatterbox.models.t3.inference.alignment_stream_analyzer import LLAMA_ALIGNED_HEADS as HEADS  # noqa: E402
from chatterbox.models.t3.inference.alignment_stream_analyzer import AlignmentStreamAnalyzer  # noqa: E402
from safetensors.torch import load_file  # noqa: E402

RATE = 24000
STEPS = 10
# Sin AMX, bf16 se emula y va mucho más lento que la precisión normal.
AMX = 'amx_bf16' in open('/proc/cpuinfo').read() if os.path.exists('/proc/cpuinfo') else False
DTYPE = torch.bfloat16 if AMX else torch.float32


class Watch(AlignmentStreamAnalyzer):
    """El vigilante original, pero la atención se la damos nosotros."""

    def _add_attention_spy(self, *_):
        pass


class Motor:
    def __init__(self, models, ref_seconds=5.0):
        d = os.path.join(models, 'chatterbox')
        ve = M.VoiceEncoder()
        ve.load_state_dict(torch.load(f'{d}/ve.pt', map_location='cpu', weights_only=True))
        state = load_file(f'{d}/t3_es_es.safetensors')
        cfg = M.T3Config.multilingual()
        cfg.text_tokens_dict_size = state['text_emb.weight'].shape[0]
        t3 = M.T3(cfg)
        t3.load_state_dict(state)
        gen = M.S3Gen()
        gen.load_state_dict(load_file(f'{d}/s3gen_v3.safetensors'), strict=False)
        self.tts = M.ChatterboxMultilingualTTS(t3.eval(), gen.eval(), ve.eval(), M.MTLTokenizer(f'{d}/grapheme_mtl_merged_expanded_v1.json'), 'cpu')
        self.tts.DEC_COND_LEN = int(ref_seconds * RATE)
        self.t3, self.gen = t3, gen
        t3.tfmr.config._attn_implementation = 'sdpa'
        t3.tfmr.to(DTYPE)
        flow = gen.flow.inference

        def fast_flow(*a, **k):
            with torch.autocast('cpu', dtype=torch.bfloat16, enabled=AMX):
                r = flow(*a, **k)
            return (r[0].float(), *r[1:])

        gen.flow.inference = fast_flow
        self.voices, self.seen, self.watching = {}, {}, False
        for layer, head in HEADS:
            t3.tfmr.layers[layer].self_attn.register_forward_hook(self._eye(layer, head), with_kwargs=True)

    def add_voice(self, name, wav):
        if name not in self.voices:
            self.tts.prepare_conditionals(wav)
            self.voices[name] = self.tts.conds

    def _eye(self, layer, head):
        """Recalcula la atención de una sola cabeza: es lo único que mira el vigilante."""

        def hook(mod, args, kw, _out):
            if not self.watching:
                return
            x = (kw['hidden_states'] if 'hidden_states' in kw else args[0])[0::2]
            d, w = mod.head_dim, 2 if self.first else 1
            q = F.linear(x[:, -w:], mod.q_proj.weight[head * d:(head + 1) * d]).float()
            cos, sin = (t[0::2, -w:].float() for t in kw['position_embeddings'])
            q = q * cos + torch.cat([-q[..., d // 2:], q[..., :d // 2]], -1) * sin
            past = kw.get('past_key_values', kw.get('past_key_value'))
            k = (past.layers[layer].keys if hasattr(past, 'layers') else past.key_cache[layer])[0::2, head].float()
            z = (q @ k.transpose(1, 2) / d**0.5).masked_fill(self.mask[0::2, None, :] == 0, -1e9)
            self.seen[layer] = z.softmax(-1)

        return hook

    @torch.inference_mode()
    def tokens(self, items, per_letter=3.0, temperature=0.8, repetition=2.0, min_p=0.05):
        """items: (texto, voz, expresividad, adherencia). Devuelve las fichas de voz de cada una, o None si no acaba."""
        t3, hp = self.t3, self.t3.hp
        embeds, limit, spans = [], [], []
        bos = t3.speech_emb(torch.tensor([[hp.start_speech_token]])) + t3.speech_pos_emb.get_fixed_embedding(0)
        for text, voice, exaggeration, cfg in items:
            c = self.voices[voice].t3
            cond = M.T3Cond(speaker_emb=c.speaker_emb, cond_prompt_speech_tokens=c.cond_prompt_speech_tokens, emotion_adv=exaggeration * torch.ones(1, 1, 1))
            tk = self.tts.tokenizer.text_to_tokens(M.punc_norm(text), language_id='es')
            tk = F.pad(F.pad(torch.cat([tk, tk]), (1, 0), value=hp.start_text_token), (0, 1), value=hp.stop_text_token).long()
            e, _ = t3.prepare_input_embeds(t3_cond=cond, text_tokens=tk, speech_tokens=hp.start_speech_token * torch.ones_like(tk[:, :1]), cfg_weight=cfg)
            spans.append((e.shape[1] - 1 - tk.shape[1], tk.shape[1]))
            embeds.append(torch.cat([e, bos.expand(2, -1, -1)], 1))
            limit.append(int(max(80, len(text) * per_letter)))
        n, total, dim = len(items), max(e.shape[1] for e in embeds), embeds[0].shape[2]
        x = torch.zeros(2 * n, total, dim)
        mask = torch.zeros(2 * n, total, dtype=torch.long)
        watch = []
        for i, e in enumerate(embeds):
            pad = total - e.shape[1]
            x[2 * i:2 * i + 2, pad:] = e
            mask[2 * i:2 * i + 2, pad:] = 1
            a, b = spans[i]
            # El vigilante falla con textos de menos de seis letras: se le añaden columnas vacías.
            watch.append((Watch(None, None, (0, max(b, 8)), eos_idx=hp.stop_speech_token), pad + a, b))
        cfg = torch.tensor([i[3] for i in items])[:, None]
        used = torch.zeros(n, t3.speech_head.out_features, dtype=torch.bool)
        used[:, hp.start_speech_token] = True
        out, done, alive = [[] for _ in items], [None] * n, list(range(n))
        pos, past = (mask.cumsum(1) - 1).clamp(min=0), None
        self.watching = True
        for step in range(max(limit)):
            self.first, self.mask = step == 0, mask
            o = t3.tfmr(inputs_embeds=x.to(DTYPE), attention_mask=mask, position_ids=pos, past_key_values=past, use_cache=True)
            past = o.past_key_values
            logits = t3.speech_head(o.last_hidden_state[:, -1].float())
            cond, uncond = logits[0::2], logits[1::2]
            logits = cond + cfg * (cond - uncond)
            attention = torch.stack([self.seen[layer] for layer, _ in HEADS]).mean(0)
            for j, i in enumerate(alive):
                w, a, b = watch[i]
                q = F.pad(attention[j][:, a:a + b], (max(b, 8) - b, 0))
                w.last_aligned_attns = [torch.cat([torch.zeros(q.shape[1], q.shape[1]), q]) if step == 0 else q]
                logits[j:j + 1] = w.step(logits[j:j + 1], out[i][-1] if out[i] else None)
            logits = torch.where(used, torch.where(logits > 0, logits / repetition, logits * repetition), logits) / temperature
            p = logits.softmax(-1)
            p = p * (p >= min_p * p.max(-1, keepdim=True).values)
            pick = torch.multinomial(p / p.sum(-1, keepdim=True), 1)
            used.scatter_(1, pick, True)
            keep = []
            for j, i in enumerate(alive):
                t = int(pick[j])
                if t == hp.stop_speech_token:
                    done[i] = out[i]
                elif step < limit[i]:
                    out[i].append(t)
                    keep.append(j)
            if not keep:
                break
            if len(keep) < len(alive):
                rows = torch.tensor([r for j in keep for r in (2 * j, 2 * j + 1)])
                kept = torch.tensor(keep)
                past.batch_select_indices(rows)
                mask, pos, pick, cfg, used = mask[rows], pos[rows], pick[kept], cfg[kept], used[kept]
                alive = [alive[j] for j in keep]
            x = (t3.speech_emb(pick) + t3.speech_pos_emb.get_fixed_embedding(step + 1)).repeat_interleave(2, 0)
            mask, pos = F.pad(mask, (0, 1), value=1), pos[:, -1:] + 1
        self.watching = False
        return done

    @torch.inference_mode()
    def wave(self, tokens, voice):
        w, _ = self.gen.inference(speech_tokens=M.drop_invalid_tokens(torch.tensor(tokens)), ref_dict=self.voices[voice].gen, n_cfm_timesteps=STEPS)
        # Marca de agua inaudible del fabricante: identifica el audio como sintético.
        return self.tts.watermarker.apply_watermark(w.squeeze(0).float().numpy(), sample_rate=RATE)
