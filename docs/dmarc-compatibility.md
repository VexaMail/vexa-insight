# DMARC tag compatibility

How the app reads a published DMARC record, against RFC 9989 (May 2026) and the
RFC 7489 tags still found in DNS.

| Tag                        | In the app                                                                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `t`                        | `t=y` lowers `p` by one level: `reject` counts as `quarantine`, `quarantine` as `none`. The finding says "in test mode"                             |
| `np`                       | Accepts the same values as `p`; any other value damages the policy. Shown, not scored                                                               |
| `psd`                      | Shown, not scored. The public checker uses it in its DNS tree walk                                                                                  |
| `pct`                      | Removed by RFC 9989, still honoured by older receivers. Below 100 it costs 10 points in the app and part of the policy points in the public checker |
| `rf`, `ri`                 | Removed by RFC 9989. Shown, not scored                                                                                                              |
| Unknown tags               | Listed as a note. Receivers must ignore them, so the record stays valid                                                                             |
| Invalid `t` or `psd` value | Listed as a note and read as the default, `t=n` or `psd=u`                                                                                          |

## Known differences

- **The `np` tag.** A subdomain without a record of its own shows the policy it
  inherits from a parent, found with the DNS tree walk. The app assumes that a
  monitored domain exists, so it applies `sp` or `p` and never `np`. The public
  checker answers "unknown" when the parent's record has `np`.

## Damaged records

- An invalid or missing `p`, or an invalid `sp` or `np`, counts as `p=none` when
  the record has a valid `rua` address, and as no record otherwise. The finding
  says "Damaged policy".
- An invalid `adkim`, `aspf` or `pct` is listed as a note and read as its
  default.
- A repeated tag makes the record invalid.
- TXT records at `_dmarc` that are not DMARC records, such as the answer of a
  wildcard record, are skipped. Several DMARC records count as none, and the
  finding says so.
