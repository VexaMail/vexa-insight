# DMARC tag compatibility

How the app reads a published DMARC record, against RFC 9989 (May 2026) and the
RFC 7489 tags still found in DNS.

| Tag                        | In the app                                                                                                                                          |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `t`                        | `t=y` lowers `p` by one level: `reject` counts as `quarantine`, `quarantine` as `none`. The finding says "in test mode"                             |
| `np`                       | Accepts the same values as `p`; any other value makes the record invalid. Shown, not scored                                                         |
| `psd`                      | Shown, not scored. The public checker uses it in its DNS tree walk                                                                                  |
| `pct`                      | Removed by RFC 9989, still honoured by older receivers. Below 100 it costs 10 points in the app and part of the policy points in the public checker |
| `rf`, `ri`                 | Removed by RFC 9989. Shown, not scored                                                                                                              |
| Unknown tags               | Listed as a note. Receivers must ignore them, so the record stays valid                                                                             |
| Invalid `t` or `psd` value | Listed as a note and read as the default, `t=n` or `psd=u`                                                                                          |

## Known differences

- **Inherited policy.** The app reads `_dmarc.<domain>` only. The public checker
  also walks up the DNS tree, so a subdomain without a record of its own can
  show an inherited policy there and "No DMARC record" in the app.
- **Damaged records.** A receiver treats a record with an invalid or missing `p`
  and a valid `rua` as `p=none`, and ignores errors in optional tags such as
  `adkim`. The app reports both as invalid.
