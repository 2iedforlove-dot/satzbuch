"""Gegenstück zu gleich.js: dieselben Eingaben durch die ungerundeten PyTorch-Netze (CPU)."""
import sys, json, pathlib
import torch, torch.nn.functional as F
D, O = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
J = json.loads((O / 'gleich.json').read_text()); ST = json.loads((D / 'statisch.json').read_text()); MU = json.loads((D / 'masse.json').read_text())
W = {k: torch.load(D / (k + '.pt'), map_location='cpu') for k in ('vert', 'ueb', 'text')}
if 'rund' in sys.argv: # gleiche 8-Bit-Rundung wie in modell.bin: dann muss der Unterschied fast null sein
    for w in W.values():
        for n, v in w.items():
            if v.ndim > 1: z = v.reshape(v.shape[0], -1); q = z.abs().amax(1) / 127; q[q == 0] = 1; w[n] = (torch.round(z / q[:, None]).clamp(-127, 127) * q[:, None]).reshape(v.shape)
lin = lambda w, n, x: F.linear(x, w[n + '.weight'], w[n + '.bias'])
w = W['vert']; d = []
for z in J['vert']:
    x = torch.tensor(z['x'], dtype=torch.float32); y = F.softmax(lin(w, '3', F.relu(lin(w, '2', F.relu(lin(w, '1', x))))), 0)
    d.append((y - torch.tensor(list(z['y'].values()))).abs().max().item())
print(f'Verteiler: größter Unterschied {max(d) * 100:.3f} Prozentpunkte')
w = W['ueb']; st = torch.tensor(ST['ueb'], dtype=torch.float32); d = []
for z in J['ueb']:
    f = lambda v: torch.tensor(v, dtype=torch.float32); i = z['id']
    h = F.relu(lin(w, 'profil', f(z['p'])) + lin(w, 'ding', st[i]) + w['eigen.weight'][i] + lin(w, 'lage', f(z['l']))); d.append(abs(lin(w, 'aus', F.relu(lin(w, 'mitte', h))).item() - z['y']))
print(f'Übungswähler: größter Unterschied {max(d):.4f} Punkte, Mitte {sorted(d)[len(d) // 2]:.4f}')
w = W['text']; d = []; anders = 0; n = 0
for z in J['text']:
    x = torch.stack([w['emb.weight'][torch.tensor(k)].mean(0) for k in z['k']]); x = F.pad(x, (0, 0, 2, 2)).T[None]
    y = F.relu(F.conv1d(x, w['f1.weight'], w['f1.bias'], padding=2)); q = F.relu(F.conv1d(y, w['f2.weight'], w['f2.bias'], padding=2, dilation=2))
    o = torch.sigmoid(lin(w, 'v2', F.relu(lin(w, 'v1', torch.cat([y.amax(2), q.amax(2)], 1)))))[0]; js = torch.tensor(z['y'])
    d.append((o - js).abs().max().item()); anders += ((o > .5) != (js > .5)).sum().item(); n += len(js)
print(f'Versteher: größter Unterschied {max(d):.4f}, Mitte {sorted(d)[len(d) // 2]:.5f}, {anders} von {n} Ja/Nein-Antworten anders')
