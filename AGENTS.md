# Repository guardrails

- Keep `CNAME` and every canonical, Open Graph, Twitter, and schema URL on `drbhaktimt.online`.
- Every inline `<svg>` must include explicit `width`, `height`, `viewBox`, and `fill` or `stroke` attributes.
- Audit the 375px and 414px breakpoints for zero horizontal overflow and zero button overlap before shipping. Bump the `?v=` cache-buster whenever `styles.css` or `script.js` changes.
- Never hide content with `opacity: 0` unless a JS-verified progressive class controls the state. Content must remain visible when JavaScript fails.
- Keep visible FAQ questions and answers synchronized word-for-word with the homepage `FAQPage` JSON-LD.
- Keep all patient-facing copy AYUSH and ASCI compliant. Do not promise cures, guaranteed outcomes, or miracle results.
