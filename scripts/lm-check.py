#!/usr/bin/env python3
"""Checks shared/lm-worker.js against the numpy reference in lm_ref.py.

  python3 scripts/lm-check.py            tiny random GPT-2-shaped model; no download
  python3 scripts/lm-check.py --full     real GPT-2 small from Hugging Face (548 MB),
                                         and the tokenizer against tiktoken

Passes when every field agrees: top ids, chances within 1e-4 absolute,
entropy within 1e-3 bits, the taken word's rank exact. Also checks that a
branch reuses the cached prefix and gives the same numbers as a fresh pass."""
import json, os, subprocess, sys, tempfile, struct, urllib.request
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import lm_ref

HERE = os.path.dirname(os.path.abspath(__file__))
NODE = os.path.join(HERE, 'lm-node.js')
fails = 0


def bad(m):
    global fails
    fails += 1
    print('FAIL:', m)


def write_safetensors(path, tensors):
    hdr, off, blobs = {}, 0, []
    for k, a in tensors.items():
        b = np.ascontiguousarray(a, dtype='<f4').tobytes()
        hdr[k] = {'dtype': 'F32', 'shape': list(a.shape), 'data_offsets': [off, off + len(b)]}
        off += len(b)
        blobs.append(b)
    h = json.dumps(hdr).encode()
    h += b' ' * ((8 - len(h) % 8) % 8)
    with open(path, 'wb') as f:
        f.write(struct.pack('<Q', len(h)))
        f.write(h)
        for b in blobs:
            f.write(b)


def tiny_model(path, V=301, D=48, L=2, H=4, C=40, seed=3):
    r = np.random.default_rng(seed)
    t = {'transformer.wte.weight': r.normal(0, .4, (V, D)), 'transformer.wpe.weight': r.normal(0, .1, (C, D))}
    for l in range(L):
        p = 'transformer.h.%d.' % l
        t[p + 'ln_1.weight'] = 1 + r.normal(0, .1, D); t[p + 'ln_1.bias'] = r.normal(0, .1, D)
        t[p + 'attn.c_attn.weight'] = r.normal(0, .2, (D, 3 * D)); t[p + 'attn.c_attn.bias'] = r.normal(0, .05, 3 * D)
        t[p + 'attn.c_proj.weight'] = r.normal(0, .2, (D, D)); t[p + 'attn.c_proj.bias'] = r.normal(0, .05, D)
        t[p + 'ln_2.weight'] = 1 + r.normal(0, .1, D); t[p + 'ln_2.bias'] = r.normal(0, .1, D)
        t[p + 'mlp.c_fc.weight'] = r.normal(0, .2, (D, 4 * D)); t[p + 'mlp.c_fc.bias'] = r.normal(0, .05, 4 * D)
        t[p + 'mlp.c_proj.weight'] = r.normal(0, .2, (4 * D, D)); t[p + 'mlp.c_proj.bias'] = r.normal(0, .05, D)
        t[p + 'attn.bias'] = np.ones((1, 1, C, C))  # present in real checkpoints; must be skipped
    t['transformer.ln_f.weight'] = 1 + r.normal(0, .1, D); t['transformer.ln_f.bias'] = r.normal(0, .1, D)
    write_safetensors(path, t)


def node(model, n_head, job):
    with tempfile.NamedTemporaryFile('w', suffix='.json', delete=False) as f:
        json.dump(job, f)
    out = subprocess.run(['node', NODE, model, str(n_head), f.name], capture_output=True, text=True, timeout=3600)
    if out.returncode:
        print(out.stderr)
        raise SystemExit('the worker failed to run')
    return [json.loads(l) for l in out.stdout.splitlines() if l.strip()]


def compare(label, js, ref, k):
    if len(js) != len(ref):
        bad('%s: %d fields from the worker, %d from numpy' % (label, len(js), len(ref))); return
    worst = 0.0
    for a, b in zip(js, ref):
        if a['top'][:k] != b['top'][:k]:
            # ties at the cut can swap order only where chances are equal to float precision
            pa = dict(zip(a['top'], a['ps'])); pb = dict(zip(b['top'], b['ps']))
            if any(abs(pa.get(i, 0) - pb.get(i, 0)) > 1e-4 for i in set(a['top'][:k]) | set(b['top'][:k])):
                bad('%s at %d: top ids differ %s vs %s' % (label, a['at'], a['top'][:6], b['top'][:6])); continue
        for x, y in zip(a['ps'][:k], b['ps'][:k]):
            worst = max(worst, abs(x - y))
        if abs(a['entropy'] - b['entropy']) > 1e-3:
            bad('%s at %d: entropy %.5f vs %.5f' % (label, a['at'], a['entropy'], b['entropy']))
        if b.get('takenRank') and a['takenRank'] != b['takenRank']:
            bad('%s at %d: taken rank %d vs %d' % (label, a['at'], a['takenRank'], b['takenRank']))
    if worst > 1e-4:
        bad('%s: chances differ by up to %.2g' % (label, worst))
    print('%s: %d fields, chances agree to %.1e' % (label, len(js), worst))


def check(model, n_head, ids, branch_at, branch_tail, k=20):
    ref = lm_ref.GPT2(model, n_head)
    full = lm_ref.fields(ref, ids, k)
    b = ids[:branch_at] + branch_tail
    bref = lm_ref.fields(ref, b, k)
    runs = [
        {'ids': ids, 'from': 0, 'fresh': True},
        {'ids': b, 'from': len(b) - 1},                 # branch: should reuse the prefix
        {'ids': b, 'from': 0, 'fresh': True},           # same branch, from scratch
        {'ids': ids, 'from': 0, 'fresh': True, 'chunk': 1},  # incremental, one token at a time
    ]
    out = node(model, n_head, {'runs': runs, 'k': k})
    compare('prefill', out[0]['fields'], full, k)
    compare('branch end', out[1]['fields'], bref[-1:], k)
    if out[1]['reused'] < branch_at:
        bad('branch reused only %d cached positions, expected %d' % (out[1]['reused'], branch_at))
    else:
        print('branch reused %d cached positions' % out[1]['reused'])
    compare('branch fresh', out[2]['fields'], bref, k)
    compare('one token at a time', out[3]['fields'], full, k)
    return out


def check_lens(model, n_head, ids, prompt, k=10):
    """pentimento's view: the lens after a prompt, then after each token added."""
    ref = lm_ref.GPT2(model, n_head)
    out = node(model, n_head, {'lens': ids, 'prompt': prompt, 'k': k})[0]
    worst = 0.0
    for i, layers in enumerate(out['lens']):
        want = lm_ref.lens(ref, ids[:prompt + i])
        for l, row in enumerate(layers):
            w = want[l]
            for t, p in zip(row['top'], row['ps']):
                worst = max(worst, abs(p - w[t]))
            best = sorted(range(len(w)), key=lambda v: (-w[v], v))[:3]
            if row['top'][:3] != best and any(abs(w[a] - w[b]) > 1e-4 for a, b in zip(row['top'][:3], best)):
                bad('lens step %d layer %d: top %s vs %s' % (i, l, row['top'][:3], best))
    if worst > 1e-4:
        bad('lens: chances differ by up to %.2g' % worst)
    print('lens: %d steps x %d layers, chances agree to %.1e' % (len(out['lens']), out['L'] + 1, worst))


def main():
    if '--full' not in sys.argv:
        d = tempfile.mkdtemp()
        m = os.path.join(d, 'tiny.safetensors')
        tiny_model(m)
        r = np.random.default_rng(1)
        ids = r.integers(0, 301, 23).tolist()
        check(m, 4, ids, 9, r.integers(0, 301, 6).tolist(), k=40)
        check_lens(m, 4, ids[:12], 8)
    else:
        name = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'gpt2'
        heads = {'gpt2': 12, 'gpt2-medium': 16, 'gpt2-large': 20}[name]
        base = 'https://huggingface.co/openai-community/%s/resolve/main/' % name
        d = os.environ.get('LM_CACHE', tempfile.mkdtemp())
        if name != 'gpt2':
            d = os.path.join(d, name)
        os.makedirs(d, exist_ok=True)
        for f in ('model.safetensors', 'vocab.json', 'merges.txt'):
            p = os.path.join(d, f)
            if not os.path.exists(p):
                print('fetching', f); urllib.request.urlretrieve(base + f, p)
        text = 'The old man looked out at the sea, and the sea looked back.'
        got = node(os.path.join(d, 'model.safetensors'), heads, {'text': text, 'vocab': os.path.join(d, 'vocab.json'), 'merges': os.path.join(d, 'merges.txt')})
        ids = got[0]['ids']
        import tiktoken
        want = tiktoken.get_encoding('gpt2').encode(text)
        if ids != want:
            bad('tokenizer: %s vs tiktoken %s' % (ids, want))
        else:
            print('tokenizer agrees with tiktoken on %d tokens' % len(ids))
        ids = [50256] + ids
        check(os.path.join(d, 'model.safetensors'), heads, ids, 8, [262, 6766], k=20)
        check_lens(os.path.join(d, 'model.safetensors'), heads, ids[:10], 7)
    print('lm-check:', 'FAILED' if fails else 'passed')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
