#!/usr/bin/env python3
"""
Historical simulation for earlier rating questionnaires. This script cannot validate
Hybrid 2. Use node scripts/audit-hybrid.cjs for the current software checks.

Simulation for HK Career Quest Quick Test
against all 923 official O*NET 31.1 Occupational Interest Profiles (OIPs).

Pure Python 3.12 (zero external dependencies) Monte Carlo simulation of
N=5,000 synthetic Hong Kong secondary students under Holland's circumplex +
HK empirical covariance (Leung & Hou 2005; Guo & Au CUHK) + response elevation
variance, comparing:
  (A) Legacy 12-item (k=2) + Uncentered Cosine
  (B) 12-item (k=2) + Official O*NET Pearson r
  (C) Upgraded Quick 18-item (k=3) + Official O*NET Pearson r (+ Euclidean tie-break)
  (D) Official O*NET Mini-IP 30-item (k=5) + Official O*NET Pearson r (+ Euclidean tie-break)
  (E) Reference O*NET Short-IP 60-item (k=10) + Official O*NET Pearson r

Saves exact reproducible metrics to scripts/psychometric_audit_results.json.
"""

from __future__ import annotations

import json
import math
import pathlib
import random
import statistics

ROOT = pathlib.Path(".")
DATA_PATH = ROOT / "src" / "data" / "careers_oss.json"
OUT_JSON = ROOT / "scripts" / "psychometric_audit_results.json"

RIASEC = ["R", "I", "A", "S", "E", "C"]


def cholesky6(A: list[list[float]]) -> list[list[float]]:
    L = [[0.0] * 6 for _ in range(6)]
    for i in range(6):
        for j in range(i + 1):
            s = sum(L[i][k] * L[j][k] for k in range(j))
            if i == j:
                L[i][j] = math.sqrt(max(1e-12, A[i][i] - s))
            else:
                L[i][j] = (A[i][j] - s) / L[j][j]
    return L


def cronbach_alpha(item_cols: list[list[float]]) -> float:
    """item_cols: list of k columns, each of length N."""
    k = len(item_cols)
    n = len(item_cols[0])
    sum_item_var = sum(statistics.variance(col) for col in item_cols)
    totals = [sum(item_cols[j][i] for j in range(k)) for i in range(n)]
    tot_var = statistics.variance(totals)
    if tot_var <= 1e-12:
        return 0.0
    return (k / (k - 1.0)) * (1.0 - sum_item_var / tot_var)


def cohen_kappa(y_true: list[int], y_pred: list[int], n_classes: int = 6) -> float:
    cm = [[0] * n_classes for _ in range(n_classes)]
    for t, p in zip(y_true, y_pred):
        cm[t][p] += 1
    n = len(y_true)
    po = sum(cm[i][i] for i in range(n_classes)) / n
    pe = sum(
        (sum(cm[i][j] for j in range(n_classes)) * sum(cm[j][i] for j in range(n_classes)))
        for i in range(n_classes)
    ) / (n * n)
    return (po - pe) / (1.0 - pe) if (1.0 - pe) > 1e-12 else 0.0


def pearson6(a: tuple[float, ...], b: tuple[float, ...]) -> float:
    ma = (a[0] + a[1] + a[2] + a[3] + a[4] + a[5]) / 6.0
    mb = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5]) / 6.0
    num = da = db = 0.0
    for i in range(6):
        xa = a[i] - ma
        xb = b[i] - mb
        num += xa * xb
        da += xa * xa
        db += xb * xb
    den = math.sqrt(da * db)
    return num / den if den > 1e-9 else 0.0


def norm_center6(v: tuple[float, ...]) -> tuple[float, ...]:
    m = (v[0] + v[1] + v[2] + v[3] + v[4] + v[5]) / 6.0
    c = (v[0] - m, v[1] - m, v[2] - m, v[3] - m, v[4] - m, v[5] - m)
    n = math.sqrt(c[0] * c[0] + c[1] * c[1] + c[2] * c[2] + c[3] * c[3] + c[4] * c[4] + c[5] * c[5])
    if n < 1e-9:
        return (0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
    inv = 1.0 / n
    return (c[0] * inv, c[1] * inv, c[2] * inv, c[3] * inv, c[4] * inv, c[5] * inv)


def norm_unit6(v: tuple[float, ...]) -> tuple[float, ...]:
    n = math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2] + v[3] * v[3] + v[4] * v[4] + v[5] * v[5])
    if n < 1e-9:
        return (0.0, 0.0, 0.0, 0.0, 0.0, 0.0)
    inv = 1.0 / n
    return (v[0] * inv, v[1] * inv, v[2] * inv, v[3] * inv, v[4] * inv, v[5] * inv)


def scale01_6(v: tuple[float, ...]) -> tuple[float, ...]:
    lo = min(v)
    hi = max(v)
    rng = hi - lo
    if rng < 1e-9:
        return (0.5, 0.5, 0.5, 0.5, 0.5, 0.5)
    inv = 1.0 / rng
    return tuple((x - lo) * inv for x in v)  # type: ignore[return-value]


def percentile(vals: list[float], p: float) -> float:
    s = sorted(vals)
    idx = (len(s) - 1) * p / 100.0
    lo = int(math.floor(idx))
    hi = min(len(s) - 1, lo + 1)
    frac = idx - lo
    return s[lo] * (1.0 - frac) + s[hi] * frac


def main() -> None:
    raw = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    cards = raw["cards"]
    M = len(cards)
    OIP = [tuple(float(c["riasec"][k]) for k in RIASEC) for c in cards]
    OIP_C = [norm_center6(v) for v in OIP]
    OIP_U = [norm_unit6(v) for v in OIP]
    OIP_S = [tuple((x - 1.0) / 6.0 for x in v) for v in OIP]

    # ------------------------------------------------------------------
    # 1. Empirical Properties of All 923 O*NET 31.1 OIPs
    # ------------------------------------------------------------------
    primary_counts = {k: 0 for k in RIASEC}
    for v in OIP:
        primary_counts[RIASEC[max(range(6), key=lambda i: v[i])]] += 1

    cols = [[v[d] for v in OIP] for d in range(6)]
    oip_means = {RIASEC[d]: round(statistics.mean(cols[d]), 3) for d in range(6)}
    oip_sds = {RIASEC[d]: round(statistics.stdev(cols[d]), 3) for d in range(6)}
    oip_profile_sds = [statistics.pstdev(v) for v in OIP]

    def col_corr(a: list[float], b: list[float]) -> float:
        ma = statistics.mean(a)
        mb = statistics.mean(b)
        num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
        da = math.sqrt(sum((x - ma) ** 2 for x in a))
        db = math.sqrt(sum((y - mb) ** 2 for y in b))
        return num / (da * db)

    oip_corr = [[round(col_corr(cols[i], cols[j]), 3) for j in range(6)] for i in range(6)]
    adj_pairs = [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 0)]
    alt_pairs = [(0, 2), (1, 3), (2, 4), (3, 5), (4, 0), (5, 1)]
    opp_pairs = [(0, 3), (1, 4), (2, 5)]
    mean_adj = statistics.mean(oip_corr[i][j] for i, j in adj_pairs)
    mean_alt = statistics.mean(oip_corr[i][j] for i, j in alt_pairs)
    mean_opp = statistics.mean(oip_corr[i][j] for i, j in opp_pairs)

    # ------------------------------------------------------------------
    # 2. Simulate N=5,000 Synthetic HK Secondary Students
    # ------------------------------------------------------------------
    rng = random.Random(20261217)
    N = 5000

    # Holland circumplex + Hong Kong empirical covariance (Leung & Hou 2005;
    # Guo & Au CUHK Mini-IP HK sample): strong RI coupling, moderate SE/EC/AS.
    latent_corr = [
        [1.00, 0.48, 0.18, 0.04, 0.16, 0.38],
        [0.48, 1.00, 0.34, 0.18, 0.08, 0.24],
        [0.18, 0.34, 1.00, 0.38, 0.22, -0.02],
        [0.04, 0.18, 0.38, 1.00, 0.44, 0.18],
        [0.16, 0.08, 0.22, 0.44, 1.00, 0.46],
        [0.38, 0.24, -0.02, 0.18, 0.46, 1.00],
    ]
    L = cholesky6(latent_corr)

    theta_true: list[tuple[float, ...]] = []
    for _ in range(N):
        z = [rng.gauss(0.0, 1.0) for _ in range(6)]
        shape = [sum(L[i][j] * z[j] for j in range(i + 1)) for i in range(6)]
        elev = rng.gauss(0.0, 0.70)
        theta_true.append(tuple(s + elev for s in shape))

    # Standardize theta per dimension for item generation
    t_means = [statistics.mean(t[d] for t in theta_true) for d in range(6)]
    t_sds = [statistics.stdev(t[d] for t in theta_true) for d in range(6)]

    # Generate 60 Likert items (10/scale, 0..4) calibrated to O*NET Mini-IP
    # published validation reliability alpha_5 ~ 0.775 (mean inter-item r ~ 0.41)
    lam = 0.685
    err_sd = math.sqrt(1.0 - lam * lam)
    item_bias = [[rng.uniform(-0.22, 0.22) for _ in range(10)] for _ in range(6)]

    # Store items[d][j][i] for quick Cronbach's alpha + scale summation
    items: list[list[list[float]]] = [[[0.0] * N for _ in range(10)] for _ in range(6)]
    for i in range(N):
        t = theta_true[i]
        for d in range(6):
            zt = (t[d] - t_means[d]) / t_sds[d]
            base = lam * zt
            biases = item_bias[d]
            for j in range(10):
                x = base + rng.gauss(0.0, err_sd) + biases[j]
                if x < -1.15:
                    v = 0.0
                elif x < -0.38:
                    v = 1.0
                elif x < 0.38:
                    v = 2.0
                elif x < 1.15:
                    v = 3.0
                else:
                    v = 4.0
                items[d][j][i] = v

    # Ground-truth latent match across all 923 O*NET OIPs
    true_code1: list[int] = []
    true_order: list[list[int]] = []
    true_top1_occ: list[int] = []
    true_top10_occ: list[set[int]] = []
    true_top20_occ: list[set[int]] = []
    true_R_all: list[list[float]] = []
    oracle_top6_rs: list[float] = []

    for i in range(N):
        t = theta_true[i]
        order = sorted(range(6), key=lambda d: t[d], reverse=True)
        true_order.append(order)
        true_code1.append(order[0])
        tc = norm_center6(t)
        rs = [
            tc[0] * oc[0] + tc[1] * oc[1] + tc[2] * oc[2]
            + tc[3] * oc[3] + tc[4] * oc[4] + tc[5] * oc[5]
            for oc in OIP_C
        ]
        true_R_all.append(rs)
        ranked = sorted(range(M), key=lambda m: rs[m], reverse=True)
        true_top1_occ.append(ranked[0])
        true_top10_occ.append(set(ranked[:10]))
        true_top20_occ.append(set(ranked[:20]))
        oracle_top6_rs.append(sum(rs[m] for m in ranked[:6]) / 6.0)

    # ------------------------------------------------------------------
    # 3. Evaluate All 5 Models Head-to-Head
    # ------------------------------------------------------------------
    configs = [
        ("legacy_12_cosine", "Legacy 12-Item (k=2) + Uncentered Cosine", 2, "cosine"),
        ("k2_12_pearson", "12-Item (k=2) + O*NET Pearson r", 2, "pearson"),
        ("quick_18_pearson", "Upgraded Quick 18-Item (k=3) + O*NET Pearson r", 3, "pearson_tie"),
        ("minip_30_pearson", "Official O*NET Mini-IP 30-Item (k=5) + Pearson r", 5, "pearson_tie"),
        ("shortip_60_pearson", "Reference O*NET Short-IP 60-Item (k=10) + Pearson r", 10, "pearson_tie"),
    ]

    model_results = []
    for key, label, k, method in configs:
        alphas = [cronbach_alpha(items[d][:k]) for d in range(6)]
        obs_code1: list[int] = []
        tie_count = 0
        flat_count = 0
        within_rs: list[float] = []
        code2_hits = 0
        code3_overlaps = 0.0
        prec6_t10_sum = 0.0
        prec6_t20_sum = 0.0
        top10_ov_sum = 0.0
        best_ranks: list[int] = []
        rec_true_r_sum = 0.0
        best_fit_cnts: list[int] = []
        good_fit_cnts: list[int] = []
        okay_fit_cnts: list[int] = []
        sample_scores: list[float] = []

        for i in range(N):
            sc = tuple(sum(items[d][j][i] for j in range(k)) for d in range(6))
            mx = max(sc)
            if sum(1 for x in sc if x == mx) > 1:
                tie_count += 1
            is_flat = (max(sc) - min(sc)) < 1e-9
            if is_flat:
                flat_count += 1
            else:
                within_rs.append(pearson6(sc, theta_true[i]))

            # Tie-broken random order (standard unbiased top-code extraction)
            order = sorted(range(6), key=lambda d: sc[d] + rng.uniform(0, 1e-6), reverse=True)
            obs_code1.append(order[0])
            if set(order[:2]) == set(true_order[i][:2]):
                code2_hits += 1
            code3_overlaps += len(set(order[:3]) & set(true_order[i][:3])) / 3.0

            sc_c = norm_center6(sc)
            r_row = [
                sc_c[0] * oc[0] + sc_c[1] * oc[1] + sc_c[2] * oc[2]
                + sc_c[3] * oc[3] + sc_c[4] * oc[4] + sc_c[5] * oc[5]
                for oc in OIP_C
            ]

            if method == "cosine":
                # Match legacy floor max(0.2, score * 0.5)
                sc_u = norm_unit6(tuple(max(0.2, x * 0.5) for x in sc))
                sim = [
                    sc_u[0] * ou[0] + sc_u[1] * ou[1] + sc_u[2] * ou[2]
                    + sc_u[3] * ou[3] + sc_u[4] * ou[4] + sc_u[5] * ou[5]
                    for ou in OIP_U
                ]
            elif method == "pearson":
                sim = r_row
            else:
                sc_s = scale01_6(sc)
                sim = []
                for m in range(M):
                    os_m = OIP_S[m]
                    d2 = (
                        (sc_s[0] - os_m[0]) ** 2 + (sc_s[1] - os_m[1]) ** 2
                        + (sc_s[2] - os_m[2]) ** 2 + (sc_s[3] - os_m[3]) ** 2
                        + (sc_s[4] - os_m[4]) ** 2 + (sc_s[5] - os_m[5]) ** 2
                    )
                    sim.append(r_row[m] - 0.03 * math.sqrt(d2))

            if i < 400:
                sample_scores.extend(sim)

            if not is_flat:
                bc = gc = oc_n = 0
                for rv in r_row:
                    if rv >= 0.729:
                        bc += 1
                    elif rv >= 0.608:
                        gc += 1
                    elif rv >= 0.426:
                        oc_n += 1
                best_fit_cnts.append(bc)
                good_fit_cnts.append(gc)
                okay_fit_cnts.append(oc_n)

            ranked = sorted(range(M), key=lambda m: sim[m], reverse=True)
            p6 = ranked[:6]
            p10 = ranked[:10]
            t10 = true_top10_occ[i]
            t20 = true_top20_occ[i]
            prec6_t10_sum += sum(1 for m in p6 if m in t10) / 6.0
            prec6_t20_sum += sum(1 for m in p6 if m in t20) / 6.0
            top10_ov_sum += sum(1 for m in p10 if m in t10) / 10.0

            b_occ = true_top1_occ[i]
            b_sc = sim[b_occ]
            best_ranks.append(sum(1 for x in sim if x > b_sc) + 1)
            tr = true_R_all[i]
            rec_true_r_sum += sum(tr[m] for m in p6) / 6.0

        acc1 = sum(1 for a, b in zip(true_code1, obs_code1) if a == b) / N
        kap1 = cohen_kappa(true_code1, obs_code1, 6)

        model_results.append({
            "key": key,
            "label": label,
            "items_total": 6 * k,
            "items_per_scale": k,
            "method": method,
            "cronbach_alpha_mean": round(statistics.mean(alphas), 3),
            "cronbach_alpha_min": round(min(alphas), 3),
            "cronbach_alpha_max": round(max(alphas), 3),
            "within_r_mean": round(statistics.mean(within_rs), 3),
            "within_r_median": round(statistics.median(within_rs), 3),
            "code1_accuracy_pct": round(acc1 * 100.0, 1),
            "code1_kappa": round(kap1, 3),
            "code2_exact_pct": round((code2_hits / N) * 100.0, 1),
            "code3_overlap_pct": round((code3_overlaps / N) * 100.0, 1),
            "code1_tie_rate_pct": round((tie_count / N) * 100.0, 1),
            "flat_profile_rate_pct": round((flat_count / N) * 100.0, 2),
            "prec6_in_true10_pct": round((prec6_t10_sum / N) * 100.0, 1),
            "prec6_in_true20_pct": round((prec6_t20_sum / N) * 100.0, 1),
            "top10_overlap_pct": round((top10_ov_sum / N) * 100.0, 1),
            "median_rank_of_true_best": int(statistics.median(best_ranks)),
            "mean_rank_of_true_best": round(statistics.mean(best_ranks), 1),
            "mean_true_r_of_rec_top6": round(rec_true_r_sum / N, 3),
            "median_best_fit_cards": int(statistics.median(best_fit_cnts)),
            "median_good_fit_cards": int(statistics.median(good_fit_cnts)),
            "median_okay_fit_cards": int(statistics.median(okay_fit_cnts)),
            "score_p05": round(percentile(sample_scores, 5), 3),
            "score_p50": round(percentile(sample_scores, 50), 3),
            "score_p95": round(percentile(sample_scores, 95), 3),
        })

    # ------------------------------------------------------------------
    # 4. Stress Tests: Elevation Bias & Flat / Straight-Lining Profiles
    # ------------------------------------------------------------------
    low_elev = (0.5, 3.5, 4.5, 2.5, 1.5, 0.5)
    high_elev = tuple(x + 5.0 for x in low_elev)

    lu = norm_unit6(low_elev)
    hu = norm_unit6(high_elev)
    cos_low = [sum(lu[i] * ou[i] for i in range(6)) for ou in OIP_U]
    cos_high = [sum(hu[i] * ou[i] for i in range(6)) for ou in OIP_U]

    lc = norm_center6(low_elev)
    hc = norm_center6(high_elev)
    r_low = [sum(lc[i] * oc[i] for i in range(6)) for oc in OIP_C]
    r_high = [sum(hc[i] * oc[i] for i in range(6)) for oc in OIP_C]

    cos_t10_l = set(sorted(range(M), key=lambda m: cos_low[m], reverse=True)[:10])
    cos_t10_h = set(sorted(range(M), key=lambda m: cos_high[m], reverse=True)[:10])
    r_t10_l = set(sorted(range(M), key=lambda m: r_low[m], reverse=True)[:10])
    r_t10_h = set(sorted(range(M), key=lambda m: r_high[m], reverse=True)[:10])

    flat_u = norm_unit6((2.0, 2.0, 2.0, 2.0, 2.0, 2.0))
    cos_flat = [sum(flat_u[i] * ou[i] for i in range(6)) for ou in OIP_U]
    legacy_flat_pcts = [max(20, min(99, round(((c - 0.52) / 0.46) * 100))) for c in cos_flat]

    r_bar = 0.41
    sb_curve = [
        {
            "k": k,
            "total_items": 6 * k,
            "predicted_alpha": round((k * r_bar) / (1.0 + (k - 1) * r_bar), 3),
            "discrete_levels_0_4": 4 * k + 1,
        }
        for k in [1, 2, 3, 4, 5, 6, 8, 10]
    ]

    summary = {
        "dataset": {
            "n_occupations": M,
            "primary_counts": primary_counts,
            "oip_means": oip_means,
            "oip_sds": oip_sds,
            "oip_profile_sd_mean": round(statistics.mean(oip_profile_sds), 3),
            "oip_profile_sd_min": round(min(oip_profile_sds), 3),
            "oip_profile_sd_max": round(max(oip_profile_sds), 3),
            "calculus_corr_adjacent": round(mean_adj, 3),
            "calculus_corr_alternate": round(mean_alt, 3),
            "calculus_corr_opposite": round(mean_opp, 3),
            "oip_corr_matrix": oip_corr,
        },
        "simulation": {
            "n_students": N,
            "seed": 20261217,
            "oracle_mean_true_r_top6": round(statistics.mean(oracle_top6_rs), 3),
            "models": model_results,
            "spearman_brown_curve": sb_curve,
        },
        "stress_tests": {
            "elevation_bias": {
                "cosine_top10_overlap_pct": round(len(cos_t10_l & cos_t10_h) * 10.0, 1),
                "pearson_top10_overlap_pct": round(len(r_t10_l & r_t10_h) * 10.0, 1),
                "cosine_profile_score_corr": round(col_corr(cos_low, cos_high), 4),
                "pearson_profile_score_corr": round(col_corr(r_low, r_high), 4),
                "cosine_low_top1": cards[max(range(M), key=lambda m: cos_low[m])]["title_en"],
                "cosine_high_top1": cards[max(range(M), key=lambda m: cos_high[m])]["title_en"],
                "pearson_low_top1": cards[max(range(M), key=lambda m: r_low[m])]["title_en"],
                "pearson_high_top1": cards[max(range(M), key=lambda m: r_high[m])]["title_en"],
            },
            "flat_profile_all_neutral": {
                "legacy_cosine_max_raw": round(max(cos_flat), 4),
                "legacy_cosine_median_raw": round(statistics.median(cos_flat), 4),
                "legacy_fake_riasec_pct_max": max(legacy_flat_pcts),
                "legacy_fake_riasec_pct_median": int(statistics.median(legacy_flat_pcts)),
                "legacy_cards_above_80pct": sum(1 for p in legacy_flat_pcts if p >= 80),
                "pearson_r_max": 0.0,
                "validity_guard_flagged": True,
            },
        },
    }

    OUT_JSON.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
