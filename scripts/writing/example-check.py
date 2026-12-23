"""Verify the two teaching papers using standard Python only.

Run from the repo using python scripts/writing/example-check.py.
Use --planetarium-csv or --forecast-csv for a complete worked calculation.
To run outside the repo, put paper-examples.json beside this script.
"""
import argparse
import csv
from fractions import Fraction as F
import json
from pathlib import Path
from statistics import mean, median
import sys


def read_examples():
    path = Path(__file__).resolve().with_name('paper-examples.json')
    if not path.is_file():
        path = Path(__file__).resolve().parents[2] / 'src/data/writing/paper-examples.json'
    return json.loads(path.read_text(encoding='utf-8-sig'))


def checked(condition, label):
    if not condition:
        raise ValueError(label)


def check_inputs(name, expected):
    """Verify released input files in the site checkout, if present in this layout."""
    here = Path(__file__).resolve().parent
    data = here / 'data'
    if here.name == 'writing' and here.parent.name == 'scripts':
        data = here.parents[1] / 'public/writing/data'
    elif not data.is_dir():
        return
    with (data / name).open(encoding='utf-8-sig', newline='') as source:
        rows = list(csv.reader(source))
    checked(rows == expected, name + ' differs from the demonstration inputs')


def structure(papers):
    checked(set(papers) == {'C', 'R'}, 'Expected one paper for each track')
    for track, paper in papers.items():
        checked(paper['title'].strip(), track + ' title')
        checked(len(paper['brief']) == 2 and all(paper['brief']), track + ' brief')
        headings = set()
        covered = set()
        for part in paper['sections']:
            heading = part['heading']
            checked(heading not in headings and heading.strip(), track + ' duplicate or empty heading')
            headings.add(heading)
            checked(part['text'].strip() and part['units'], heading)
            covered.update(part['units'])
            checked(len(part['note']) == 2 and all(part['note']), heading + ' annotations')
            if 'table' in part:
                checked(part['caption'] and all(len(row) == len(part['table'][0]) for row in part['table']),
                        heading + ' table')
        checked(covered == {f'{track}{i:02}' for i in range(1, 25)}, track + ' unit connections')


def planetarium(paper):
    # A seat-by-seat simulation is independent of the max/min formulas in the paper.
    weights = (35, 40, 25), (60, 25, 15)
    checked(all(sum(p) == 100 for p in weights), 'Probability mass')
    check_inputs('planetarium.csv', [
        ['scenario', 'absent', 'probability', 'seats', 'ticket_points', 'full_compensation', 'rebook_cost'],
        *[[label, str(a), str(w / 100), '10', '9', '18', '6']
          for label, values in zip(('base', 'stress'), weights) for a, w in zip((0, 1, 3), values)]
    ])
    totals = {}
    audit = []
    for policy in ('F', 'R'):
        for sold in range(10, 14):
            scores, claims = [], []
            for idx, absent in enumerate((0, 1, 3)):
                admitted = rebooked = compensated = 0
                points = sold * 9
                for _ in range(sold - absent):
                    if admitted < 10:
                        admitted += 1
                    elif policy == 'R' and rebooked == 0:
                        rebooked += 1
                        points -= 6
                    else:
                        compensated += 1
                        points -= 18
                checked(admitted + rebooked + compensated + absent == sold, 'Visitor count')
                scores.append(points)
                claims.append(compensated)
                audit.append([policy, sold, absent, admitted, rebooked, compensated,
                              points, weights[0][idx], weights[1][idx]])
            if (policy, sold) == ('F', 11):
                checked(scores == [81, 99, 99], 'F11 manual row')
                checked(99 - 18 * F(35, 100) == F(927, 10), 'F11 payment cross-check')
            expected = [sum(F(p, 100) * s for p, s in zip(w, scores)) for w in weights]
            totals[policy, sold] = (*expected, max(claims))

    parts = {section['heading']: section for section in paper['sections']}
    table = parts['Results for all eight plans']['table']
    checked(table[0] == ['Sold', 'Policy', 'Base', 'Revised', 'Max c'], 'Table 1 headers')
    rows = {(policy, int(sold)): (F(base), F(revised), int(worst))
            for sold, policy, base, revised, worst in table[1:]}
    checked(len(table) == 9 and rows == totals, 'Contest table mismatch')
    # If the backup show is cancelled, only the F rows are available.
    for policy, k, count, value, worst in [
        ('F', 0, 11, '92.7', 1), ('R', 0, 12, '97.2', 1),
        ('F', 1, 10, '90.0', 0), ('R', 1, 11, '95.4', 0)
    ]:
        best = max(totals[policy, n][k] for n in range(10, 14))
        winners = [n for n in range(10, 14) if totals[policy, n][k] == best]
        checked(winners == [count] and best == F(value) and totals[policy, count][2] == worst,
                f'Wrong winner for {policy}, probability set {k}')
    checked(totals['R', 12][0] - totals['R', 11][0] == F(3, 10), 'Rebooking margin')
    checked((F(99) - 90) / 18 == F(1, 2) and 99 - 18 * F(3, 5) == F('88.2'), 'C24 boundary')
    for name, phrases in {
        'Executive summary': ['12 tickets', '97.2', '11 tickets', '92.7'],
        'Checking one row': ['0.35 × 81 + 0.40 × 99 + 0.25 × 99 = 92.7'],
        'Results for all eight plans': ['0.3 points'],
        'Two separate changes': ['10 under F', '11 under R', '90.0 and 95.4'],
        'Response to a mock reviewer': ['0.50', '0.60', '88.2']
    }.items():
        checked(all(t in parts[name]['text'] for t in phrases), name + ' numerical claims')
    return audit


def forecast(paper):
    # Constructed teaching data only. The demonstration is separate from the R24 exercise.
    observed = [19, 19, 20, 20] + [21, 20, 20, 20] * 3 + [22, 18, 17, 22]
    check_inputs('energy-v1.csv', [
        ['day', 'kWh', 'split'],
        *[[str(i), str(value), 'train' if i <= 12 else 'validation' if i <= 16 else 'test']
          for i, value in enumerate(observed, 1)]
    ])
    sequence = ' / '.join(', '.join(map(str, observed[i:i+4])) for i in range(0, 20, 4))
    parts = {section['heading']: section for section in paper['sections']}
    checked(all(sequence in p for p in paper['brief']), 'V1 brief')
    checked(sequence in parts['Data availability and reproduction']['text'], 'V1 public data')
    errors, estimates = [], []
    for lag, avg, losses in [(1, F(1, 11), [F(6, 11), F(1, 2)]),
                             (4, F(3, 8), [F(3, 8), F(0)])]:
        train = list(map(F, observed[:12]))
        changes = [train[i] - train[i-lag] for i in range(lag, len(train))]
        offsets = [mean(changes), median(changes)]
        checked(offsets == [avg, F(0)], f'Offsets for lag {lag}')
        validation = [mean(abs(observed[i] - (observed[i-lag] + offset)) for i in range(12, 16))
                      for offset in offsets]
        checked(validation == losses and validation[1] < validation[0], f'Validation for lag {lag}')
        offset = offsets[validation.index(min(validation))]
        history = observed[:16]
        predictions, absolute = [], []
        for actual in observed[16:]:
            prediction = history[-lag] + offset
            predictions.append(prediction)
            absolute.append(abs(actual - prediction))
            history.append(actual)
        estimates.append(predictions)
        errors.append(absolute)
    checked(errors == [[2, 4, 1, 5], [1, 2, 3, 2]], 'R18 paired errors')
    checked([mean(e) for e in errors] == [3, 2], 'R20 MAEs')
    checked([max(e) for e in errors] == [5, 3], 'Largest errors')
    checked([i for i, (a, b) in enumerate(zip(*errors), 17) if b >= a] == [19], 'Day 19 exception')
    rows = [list(map(str, row)) for row in zip(range(17, 21), observed[16:], *estimates, *errors)]
    result = parts['Test results']
    expected = [['Day', 'Actual', 'A', 'B', 'Error A', 'Error B'], *rows]
    checked(result['table'] == expected, 'Forecast table mismatch')
    checked(result['figure'].startswith('Figure 1.') and 'kWh' in result['figure'], 'Figure caption')
    for name, phrases in {
        'Abstract': ['3 kWh', '2 kWh', 'day 19'],
        'Forecast rules and fitting': ['1/11', '3/8'],
        'Selecting the offsets': ['0.50', '0.55', '0.375'],
        'Test results': ['12 kWh', '8 kWh', '3 and 2 kWh', '1 and 3 kWh'],
        'Discussion and limitations': ['3 kWh', '5 kWh', 'day 19'],
        'Conclusion and next test': ['1 kWh']
    }.items():
        checked(all(t in parts[name]['text'] for t in phrases), name + ' numerical claims')
    return expected


def main():
    parser = argparse.ArgumentParser(description='Recheck both illustrative classroom papers')
    files = parser.add_mutually_exclusive_group()
    files.add_argument('--planetarium-csv', action='store_true')
    files.add_argument('--forecast-csv', action='store_true')
    args = parser.parse_args()
    papers = read_examples()
    structure(papers)
    contest = planetarium(papers['C'])
    energy = forecast(papers['R'])
    if args.planetarium_csv:
        output = csv.writer(sys.stdout, lineterminator='\n')
        output.writerow(['policy', 'tickets', 'absent', 'admitted', 'rebooked', 'compensated',
                         'net_points', 'base_percent', 'revised_percent'])
        output.writerows(contest)
    elif args.forecast_csv:
        csv.writer(sys.stdout, lineterminator='\n').writerows(energy)
    else:
        print('C01-C24: 24 attendance rows, 8 plans, both probability sets, cancellation and C24 tie OK')
        print('R01-R24: V1 offsets, validation, forecasts, paired errors and summary claims OK')


if __name__ == '__main__':
    main()
