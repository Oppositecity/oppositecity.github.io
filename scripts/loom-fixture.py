#!/usr/bin/env python3
"""Computes loom/presets.json: the field at every slot of each preset text,
with the numpy reference (lm_ref.py) and the real GPT-2 small weights, so
loom/ opens with real fields drawn and nothing downloading.

  python3 scripts/loom-fixture.py           (needs numpy and tiktoken; fetches
                                            the weights from Hugging Face)

Set LM_CACHE to a folder to keep the downloaded files between runs."""
import json, os, sys, tempfile, time, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import lm_ref
import tiktoken

K = 256  # entries kept per slot; the page draws far fewer
PRESETS = [
    {'title': 'Dickinson', 'credit': 'Emily Dickinson, "The Chariot", Poems (1890), first stanza as printed then',
     'text': 'Because I could not stop for Death,\nHe kindly stopped for me;\nThe carriage held but just ourselves\nAnd Immortality.'},
    {'title': 'Moby-Dick', 'credit': 'Herman Melville, Moby-Dick, 1851, the opening',
     'text': 'Call me Ishmael. Some years ago\u2014never mind how long precisely\u2014having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.'},
    {'title': 'A tale', 'credit': 'Grimm, "The Frog King", 1812, opening, Margaret Hunt\'s translation (1884)',
     'text': 'In olden times when wishing still helped one, there lived a king whose daughters were all beautiful, but the youngest was so beautiful that the sun itself, which has seen so much, was astonished whenever it shone in her face.'},
    {'title': 'A press release', 'credit': 'written for this page',
     'text': 'Today we are excited to announce a new partnership that will empower our customers to unlock even more value, driving innovation and growth across the industry.'},
]


def main():
    base = 'https://huggingface.co/openai-community/gpt2/resolve/main/'
    d = os.environ.get('LM_CACHE', tempfile.mkdtemp())
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, 'model.safetensors')
    if not os.path.exists(p):
        print('fetching the model'); urllib.request.urlretrieve(base + 'model.safetensors', p)
    model = lm_ref.GPT2(p, 12)
    tok = tiktoken.get_encoding('gpt2')
    out = {'model': 'GPT-2 small (openai-community/gpt2), weights rounded to bf16 as in shared/lm-worker.js',
           'made': time.strftime('%Y-%m-%d'), 'k': K, 'presets': []}
    for pr in PRESETS:
        ids = [50256] + tok.encode(pr['text'])
        fs = lm_ref.fields(model, ids, K)
        names = {}
        for f in fs:
            for i in f['top']:
                names[i] = tok.decode_single_token_bytes(i).decode('utf-8', 'replace')
        for i in ids:
            names[i] = tok.decode_single_token_bytes(i).decode('utf-8', 'replace') if i != 50256 else '<|endoftext|>'
        slim = []
        for f in fs[:-1]:  # the field after the last word has no taken word; keep it too
            slim.append({'top': f['top'], 'ps': [float('%.4g' % x) for x in f['ps']], 'entropy': round(f['entropy'], 4),
                         'taken': f['taken'], 'takenRank': f['takenRank'], 'takenP': float('%.4g' % f['takenP']),
                         'drawnP': round(f['drawnP'], 5)})
        last = fs[-1]
        slim.append({'top': last['top'], 'ps': [float('%.4g' % x) for x in last['ps']], 'entropy': round(last['entropy'], 4),
                     'taken': -1, 'takenRank': -1, 'takenP': 0, 'drawnP': round(last['drawnP'], 5)})
        out['presets'].append({'title': pr['title'], 'credit': pr['credit'], 'text': pr['text'], 'ids': ids,
                               'names': {str(k): v for k, v in names.items()}, 'fields': slim})
        print(pr['title'], len(ids), 'tokens')
    dest = os.path.join(os.path.dirname(__file__), '..', 'loom', 'presets.json')
    with open(dest, 'w') as f:
        json.dump(out, f, separators=(',', ':'), ensure_ascii=False)
    print('wrote', os.path.getsize(dest), 'bytes')


if __name__ == '__main__':
    main()
