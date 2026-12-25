# Adaptive study effort engine

## Inputs and outputs
Inputs: item type, baseline minutes, student familiarity, prior sessions, explicit overrides, available study time. Output: estimated remaining minutes, range/confidence label, reason and model version. Official contact hours remain separate.
## Proposed baseline model
Defaults for demonstration only: fact 5 min, concept 20 min, practice 30 min. Familiarity multiplier: beginner 1.4, familiar 1.0, strong 0.65. Initial estimate = baseline x multiplier. Curated per-item estimates override defaults; user override has highest precedence.
## Personalization proposal
After at least five comparable completed items of a type, compute median(actual/initial estimate) and clamp to 0.5-2.0; blend 50% baseline and 50% observed multiplier initially. Exclude abandoned/invalid sessions; allow reset. Remaining estimate subtracts only explicitly recorded progress fraction, not elapsed time alone. Show low confidence until sufficient history; no punitive labels.
## Planning example
4 facts + 3 concepts + 2 practice = 140 baseline minutes; beginner estimate 196 minutes. At 60 minutes available/day, about four study days, excluding breaks, writing and later revision. Do not promise completion by that date.
## Tests
Zero items => zero workload; zero availability => unschedulable; overrides persist; missing history uses baseline; extreme duration does not explode estimate; completed item excluded from remaining work but review effort tracked separately. Validate defaults with real student sessions before claiming accuracy.
