"""Independent numpy reference for GPT-2, used to check shared/lm-worker.js
and to compute loom/presets.json. Reads a safetensors file directly; weights
are rounded to bf16 exactly as the worker rounds them, then computed in
float64, so the two should agree to about 1e-5."""
import json, re, struct
import numpy as np


def read_safetensors(path):
    with open(path, 'rb') as f:
        n = struct.unpack('<Q', f.read(8))[0]
        hdr = json.loads(f.read(n))
        base = 8 + n
        out = {}
        for k, t in hdr.items():
            if k == '__metadata__':
                continue
            s, e = t['data_offsets']
            f.seek(base + s)
            a = np.frombuffer(f.read(e - s), dtype='<f4').reshape(t['shape'])
            name = k[12:] if k.startswith('transformer.') else k
            out[name] = a
        return out


def bf16(a):
    u = np.ascontiguousarray(a, dtype='<f4').view('<u4').astype(np.uint64)
    r = ((u + 0x7FFF + ((u >> 16) & 1)) >> 16) & 0xFFFF
    return (r.astype('<u4') << 16).view('<f4').astype(np.float64)


class GPT2:
    def __init__(self, path, n_head):
        raw = read_safetensors(path)
        self.w = {k: bf16(v) for k, v in raw.items() if not re.search(r'\.attn\.(bias|masked_bias)$', k)}
        self.H = n_head
        self.L = 0
        while 'h.%d.ln_1.weight' % self.L in self.w:
            self.L += 1
        self.V, self.D = self.w['wte.weight'].shape

    @staticmethod
    def ln(x, g, b):
        m = x.mean(-1, keepdims=True)
        v = ((x - m) ** 2).mean(-1, keepdims=True)
        return (x - m) / np.sqrt(v + 1e-5) * g + b

    def logits(self, ids, keep=None):
        w, D, H = self.w, self.D, self.H
        n, hd = len(ids), D // H
        x = w['wte.weight'][ids] + w['wpe.weight'][:n]
        if keep is not None:
            keep.append(x[-1].copy())
        mask = np.triu(np.full((n, n), -np.inf), 1)
        for l in range(self.L):
            p = 'h.%d.' % l
            a = self.ln(x, w[p + 'ln_1.weight'], w[p + 'ln_1.bias'])
            qkv = a @ w[p + 'attn.c_attn.weight'] + w[p + 'attn.c_attn.bias']
            q, k, v = qkv[:, :D], qkv[:, D:2 * D], qkv[:, 2 * D:]
            o = np.zeros((n, D))
            for h in range(H):
                s = slice(h * hd, (h + 1) * hd)
                att = q[:, s] @ k[:, s].T / np.sqrt(hd) + mask
                att = np.exp(att - att.max(-1, keepdims=True))
                att /= att.sum(-1, keepdims=True)
                o[:, s] = att @ v[:, s]
            x = x + o @ w[p + 'attn.c_proj.weight'] + w[p + 'attn.c_proj.bias']
            m = self.ln(x, w[p + 'ln_2.weight'], w[p + 'ln_2.bias'])
            f = m @ w[p + 'mlp.c_fc.weight'] + w[p + 'mlp.c_fc.bias']
            f = 0.5 * f * (1 + np.tanh(np.sqrt(2 / np.pi) * (f + 0.044715 * f ** 3)))
            x = x + f @ w[p + 'mlp.c_proj.weight'] + w[p + 'mlp.c_proj.bias']
            if keep is not None:
                keep.append(x[-1].copy())
        x = self.ln(x, w['ln_f.weight'], w['ln_f.bias'])
        return x @ w['wte.weight'].T


def field(logit_row, taken=-1, k=512):
    z = logit_row - logit_row.max()
    p = np.exp(z)
    p /= p.sum()
    nz = p[p > 0]
    H = float(-(nz * np.log2(nz)).sum())
    order = np.lexsort((np.arange(len(p)), -p))[:k]
    out = {'top': order.tolist(), 'ps': p[order].tolist(), 'entropy': H, 'drawnP': float(p[order].sum())}
    if taken >= 0:
        out['taken'] = int(taken)
        out['takenP'] = float(p[taken])
        out['takenRank'] = int((p > p[taken]).sum()) + 1
    return out


def fields(model, ids, k=512):
    lg = model.logits(ids)
    return [field(lg[t], ids[t + 1] if t + 1 < len(ids) else -1, k) for t in range(len(ids))]


def lens(model, ids):
    """The logit lens at the last position: softmax(ln_f(state) @ wte.T) for
    the embedding and every layer's output, (L+1) x V."""
    keep = []
    model.logits(ids, keep)
    w = model.w
    S = model.ln(np.array(keep), w['ln_f.weight'], w['ln_f.bias']) @ w['wte.weight'].T
    S = np.exp(S - S.max(-1, keepdims=True))
    return S / S.sum(-1, keepdims=True)
