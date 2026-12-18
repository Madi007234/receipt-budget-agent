# Receipt Budget Agent: sample analysis

**Input:** [sample fixture](../examples/input.json) · **Raw result:** [JSON report](../examples/report.json)

## Spending by category

| Metric | Result |
|:--|--:|
| Current KZT | 17300 |
| Alerts | 1 |
| Categories capped | 4 |
| Over budget | 1 |

## What to look at

| Finding | Status | Detail |
|:--|:--|:--|
| Electricity | `review` | 7600 KZT · +28.81% vs prior · cap 7000 KZT · 600 KZT over budget |
| Internet | `recorded` | 5500 KZT · +0% vs prior · cap 5500 KZT · 0 KZT remaining |
| Transport | `recorded` | 4200 KZT · no comparable baseline · cap 5000 KZT · 800 KZT remaining |
| Groceries | `recorded` | 0 KZT · no comparable baseline · cap 10000 KZT · 10000 KZT remaining |

> Amounts come from supplied entries. A spending change does not by itself prove a tariff change. Budget caps apply to current-period totals, and unlisted categories have no cap.
