# Fastest Nested JSON Flattener to Dotted CSV

![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/adithyafarhan182-bot/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/adithyafarhan182-bot/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)

Entry for the make.fun bounty
[Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce).
Join make.fun with referral [mgwpv082](https://make.fun/r/mgwpv082).

## How it works

`main.ts` (plain JavaScript, Node 22 standard library only) reads the single
input file, `JSON.parse`s it, and walks each row recursively, flattening
nested plain objects into dotted column names. Arrays stay whole as compact
JSON text, nulls become empty cells that still name their column, and empty
objects name no column. Column names are collected in a null-prototype map
(so `__proto__` and `constructor` are ordinary names), sorted with
JavaScript's default string order, and each cell is CSV-escaped only when it
holds a comma, a double quote, a line feed or a carriage return.

Speed choices, measured against the practice example and synthetic
wide/deep/text tables:

- Nested dotted names are cached per prefix, so repeated shapes reuse the
  same string (and its cached hash) instead of re-concatenating per row.
- Rows are stored as flat `[columnIndex, cell]` pairs; a permutation array
  maps first-seen column order to sorted order, so output never re-hashes
  column names.
- Sparse rows (few cells, many columns) are insertion-sorted by output
  position and emitted as cached comma runs plus cells, avoiding an
  O(columns) fill-and-join per row; dense rows reuse one cells array.
- The output is assembled in pieces and joined once.

All five public examples, including the practice test, match the reference
output byte for byte.
