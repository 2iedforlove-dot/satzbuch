"""Trainiert die vier Netze von Satzbuch auf der Grafikkarte und schreibt ki/modell.bin (8 Bit).
python trainiere.py <Datenordner> <Ziel modell.bin> [vert ueb ger text]   Zwischenstände liegen im Datenordner (*.pt)."""
import sys, json, struct, time, pathlib
import numpy as np, torch, torch.nn as nn, torch.nn.functional as F

D, ZIEL, WAS = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), sys.argv[3:] or ['vert', 'ueb', 'ger', 'text']
M = json.loads((D / 'masse.json').read_text()); ST = json.loads((D / 'statisch.json').read_text())
G = torch.device('cuda'); torch.manual_seed(7); np.random.seed(7)

def lade(name, breite):
    t = [np.fromfile(f, dtype=np.float32).reshape(-1, breite) for f in sorted(D.glob(name + '_*.bin'))]
    return torch.from_numpy(np.concatenate(t))

def laufen(netz, n, schritt, epochen, bs, lr, pruef):
    opt = torch.optim.AdamW(netz.parameters(), lr=lr, weight_decay=1e-3)
    ges = epochen * (n // bs); plan = torch.optim.lr_scheduler.OneCycleLR(opt, lr, total_steps=ges + 1, pct_start=.1); t0 = time.time()
    for ep in range(epochen):
        netz.train(); p = torch.randperm(n, device=G); s = 0
        for i in range(0, n - bs + 1, bs):
            l = schritt(p[i:i + bs]); opt.zero_grad(set_to_none=True); l.backward(); nn.utils.clip_grad_norm_(netz.parameters(), 1.); opt.step(); plan.step(); s += l.detach()
        if ep % max(1, epochen // 5) == 0 or ep == epochen - 1:
            netz.eval()
            with torch.no_grad(): print(f'  Runde {ep + 1}/{epochen} Fehler {s.item() / (n // bs):.4f} {pruef()} {time.time() - t0:.0f}s', flush=True)

class Verteiler(nn.Module):
    def __init__(s): super().__init__(); setattr(s, '1', nn.Linear(M['P'], 64)); setattr(s, '2', nn.Linear(64, 64)); setattr(s, '3', nn.Linear(64, M['M']))
    def forward(s, x): return getattr(s, '3')(F.relu(getattr(s, '2')(F.relu(getattr(s, '1')(x)))))

class Waehler(nn.Module):
    """Punkte für ein Ding (Übung oder Gericht) in einer Lage. Profil, Ding und Lage werden getrennt eingelesen und addiert."""
    def __init__(s, profil, stat, lage, h=64):
        super().__init__(); s.profil = nn.Linear(profil, h); s.ding = nn.Linear(stat.shape[1], h); s.lage = nn.Linear(lage, h); s.eigen = nn.Embedding(stat.shape[0], h); nn.init.normal_(s.eigen.weight, std=.02)
        s.mitte = nn.Linear(h, 48); s.aus = nn.Linear(48, 1); s.register_buffer('stat', stat, persistent=False)
    def forward(s, p, ids, l):
        h = F.relu(s.profil(p)[:, None] + s.ding(s.stat[ids]) + s.eigen(ids) + s.lage(l)); return s.aus(F.relu(s.mitte(h)))[..., 0]

class Versteher(nn.Module):
    def __init__(s, d=24):
        super().__init__(); s.emb = nn.Embedding(M['KORB'], d, padding_idx=0); nn.init.normal_(s.emb.weight, std=.3); s.emb.weight.data[0] = 0
        s.f1 = nn.Conv1d(d, 64, 5, padding=2); s.f2 = nn.Conv1d(64, 64, 3, padding=2, dilation=2); s.v1 = nn.Linear(128, 64); s.v2 = nn.Linear(64, len(M['MARKEN']))
    def forward(s, idx, worte, aus=0.):
        k = worte[idx].long(); n = (k > 0).sum(-1, keepdim=True).clamp(min=1); x = (s.emb(k)).sum(2) / n
        x = F.pad(x, (0, 0, 2, 2)); laenge = (idx > 0).sum(1) + 4; maske = (torch.arange(x.shape[1], device=G)[None] < laenge[:, None]).float()[:, None]
        x = F.dropout(x.transpose(1, 2), aus, s.training); y = F.relu(s.f1(x)) * maske; z = F.relu(s.f2(y)) * maske
        v = F.dropout(torch.cat([y.amax(2), z.amax(2)], 1), aus, s.training); return s.v2(F.relu(s.v1(v)))

def t_vert():
    d = lade('vert', M['P'] + M['M']).to(G); n = int(len(d) * .97); x, y = d[:, :M['P']], d[:, M['P']:]; netz = Verteiler().to(G)
    f = lambda i: -(y[i] * F.log_softmax(netz(x[i]), 1)).sum(1).mean() + (y[i] * (y[i] + 1e-9).log()).sum(1).mean()
    laufen(netz, n, f, 30, 1024, 4e-3, lambda: f'Abweichung je Muskel {100 * (F.softmax(netz(x[n:]), 1) - y[n:]).abs().mean().item():.2f} Prozentpunkte'); return netz

def t_wahl(name, P, lage, anzahl, runden):
    KA = M['KAND']; d = lade(name, P + KA * (2 + lage)); n = int(len(d) * .96); d = d.to(G); p = d[:, :P]; k = d[:, P:].reshape(-1, KA, 2 + lage)
    ids, wert, l = k[..., 0].long(), k[..., 1], k[..., 2:]; da = ids >= 0; ids = ids.clamp(min=0); T = .35
    netz = Waehler(P, torch.tensor(ST[name], dtype=torch.float32, device=G), lage).to(G); w = wert.masked_fill(~da, -1e4)
    def f(i):
        ziel = F.softmax(w[i] / T, 1); return -(ziel * F.log_softmax(netz(p[i], ids[i], l[i]).masked_fill(~da[i], -1e4) / T, 1)).sum(1).mean()
    def pruef():
        q = netz(p[n:], ids[n:], l[n:]).masked_fill(~da[n:], -1e4).argmax(1, keepdim=True); v = w[n:].gather(1, q); z = torch.stack([w[n:][i][da[n:][i]].mean() for i in range(400)]).mean()
        return f'beste Wahl {100 * (v > -1e-4).float().mean():.1f} %, verschenkt {-v.mean():.3f} (Zufall {-z:.2f})'
    print(f'  {len(d)} Entscheidungen'); laufen(netz, n, f, runden, 1024, 4e-3, pruef); return netz

def t_text():
    MW = M['MAXW']; idx = torch.from_numpy(np.fromfile(D / 's_idx.bin', dtype=np.int32).reshape(-1, MW)).to(G).long(); y = torch.from_numpy(np.fromfile(D / 's_y.bin', dtype=np.uint8).reshape(len(idx), -1)).to(G).float()
    worte = torch.from_numpy(np.fromfile(D / 's_worte.bin', dtype=np.uint16).reshape(-1, 60).astype(np.int32)).to(G); n = int(len(idx) * .98); netz = Versteher().to(G)
    f = lambda i: F.binary_cross_entropy_with_logits(netz(idx[i], worte, .1), y[i]) * 10
    def pruef():
        a = torch.cat([netz(idx[j:j + 1000], worte) for j in range(n, len(idx), 1000)]) > 0; b = y[n:] > 0; tp = (a & b).sum(); return f'F1 {100 * 2 * tp / (a.sum() + b.sum()):.1f} %, Satz ganz richtig {100 * (a == b).all(1).float().mean():.1f} %'
    print(f'  {len(idx)} Sätze'); laufen(netz, n, f, 14, 512, 4e-3, pruef); return netz

JOBS = {'vert': (Verteiler, t_vert), 'ueb': (lambda: Waehler(M['P'], torch.zeros(M['nU'], M['sU']), M['dU']), lambda: t_wahl('ueb', M['P'], M['dU'], M['nU'], 24)),
        'ger': (lambda: Waehler(M['E'], torch.zeros(M['nG'], M['sG']), M['dE']), lambda: t_wahl('ger', M['E'], M['dE'], M['nG'], 24)), 'text': (Versteher, t_text)}
for k in WAS: print(k, flush=True); torch.save(JOBS[k][1]().state_dict(), D / (k + '.pt')); torch.cuda.empty_cache()

teile, roh = [], b''; anzahl = 0
for k in JOBS:
    if not (D / (k + '.pt')).exists(): print('fehlt noch', k); continue
    for name, w in torch.load(D / (k + '.pt'), map_location='cpu').items():
        w = w.numpy().astype(np.float32); anzahl += w.size; voll = ('' if k == 'text' else k + '.') + name
        if w.ndim == 1: teile.append({'name': voll, 'form': list(w.shape), 'typ': 'f', 'ab': len(roh)}); roh += w.tobytes(); continue
        z = w.reshape(w.shape[0], -1); s = np.abs(z).max(1) / 127; s[s == 0] = 1; q = np.clip(np.round(z / s[:, None]), -127, 127).astype(np.int8)
        teile.append({'name': voll, 'form': list(w.shape), 'typ': 'q', 'ab': len(roh)}); roh += s.astype(np.float32).tobytes() + q.tobytes()
        roh += b'\0' * (-len(roh) % 4)
kopf = json.dumps({'stand': time.strftime('%Y-%m-%d'), 'gewichte': anzahl, 'teile': teile}).encode(); kopf += b' ' * (-len(kopf) % 4)
ZIEL.write_bytes(struct.pack('<II', 0x314b4253, len(kopf)) + kopf + roh); print(f'{ZIEL.name}: {anzahl} Gewichte, {ZIEL.stat().st_size // 1024} KB')
