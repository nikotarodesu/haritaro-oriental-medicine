# Acupoint JS compatibility check

HARITARO can use the independently maintained Acupoint JS identifier library to validate its generated public point catalog without replacing educational content or altering production app behavior.

Pinned compatible source: `nikotarodesu/acupoint-js@2b1b8915585da212b5a47fefd0e76412583bfe57` (v0.2.0).

```sh
git clone https://github.com/nikotarodesu/acupoint-js.git /tmp/acupoint-js
git -C /tmp/acupoint-js checkout 2b1b8915585da212b5a47fefd0e76412583bfe57
node scripts/verify-acupoint-js.mjs /tmp/acupoint-js/src/index.js
```

This checks that the generated catalog covers the same canonical 361 points, has no duplicate codes, and has an exact Japanese name match. A failed check is a signal for human review, not an instruction to overwrite either source. This check is not an independent accuracy or clinical validation. It does not collect patient data, rely on npm publication, or change application runtime.

Before integrating into the live search UI, run the existing search regressions and full Next.js build; preserve HARITARO's distinct terminology and search behavior. Updates to the library pin require review.
