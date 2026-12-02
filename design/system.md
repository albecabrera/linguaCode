# LinguaCode design system

_Synchronized inventory of values found in the current project stylesheets. This document records existing tokens; it does not introduce a replacement global theme. Rechecked the current catalog layers before MISSION FITNESS design._

## Sources

- `pages/assets/site.css` — shared catalog surface, layout, controls, and liquid-glass presentation.
- `pages/assets/fachkompass.css` — current responsive Fachkompass catalog layer.
- `pages/advent-calendar/css/style.css` — current Adventskalender visual language and preview controls.
- `pages/eduplay/style.css` — card and game surface family.
- `pages/spiele/style.css` — shared interactive game surfaces.
- Module styles under `pages/` — exercise-specific families and state colors.

## Typography

| Token / role | Value | Source |
| --- | --- | --- |
| Primary stack | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | `pages/assets/site.css` |
| Compact stack | `system-ui, sans-serif` | `pages/eduplay/style.css` |
| Code stack | `ui-monospace, SFMono-Regular, Menlo, monospace` | module styles |
| Catalog hero heading | `clamp(2.8rem, 6vw, 5.8rem)` | `pages/assets/site.css` |
| Fachkompass hero heading | `clamp(2.4rem, 5vw, 4.6rem)` | `pages/assets/fachkompass.css` |
| Body rhythm | `16px / 1.55` | `pages/assets/site.css` |

## Catalog color tokens

| Token / role | Value | Source |
| --- | --- | --- |
| `--fk-navy` | `#172554` | `pages/assets/fachkompass.css` |
| `--fk-blue` | `#1463b5` | `pages/assets/fachkompass.css` |
| `--fk-bright` | `#2878e8` | `pages/assets/fachkompass.css` |
| `--fk-paper` | `#f5f7fb` | `pages/assets/fachkompass.css` |
| `--fk-ink` | `#26334d` | `pages/assets/fachkompass.css` |
| `--fk-muted` | `#57696e` | `pages/assets/fachkompass.css` |
| `--fk-line` | `#dce3e0` | `pages/assets/fachkompass.css` |
| `--fk-yellow` | `#ffd452` | `pages/assets/fachkompass.css` |
| `--fk-mint` | `#c8eddf` | `pages/assets/fachkompass.css` |
| `--fk-pale-blue` | `#dce9ff` | `pages/assets/fachkompass.css` |
| Shared ink | `#19252f` | `pages/assets/site.css` |
| Shared paper | `#f7f8f7` | `pages/assets/site.css` |
| Shared mint | `#a9d9c8` | `pages/assets/site.css` |
| Shared accent | `#e86e4a` | `pages/assets/site.css` |
| Shared emerald | `#20816f` | module styles |
| Shared rust | `#a84628` | module styles |
| Shared ochre | `#b96d13` | module styles |
| Dark panel | `#172e38` | `pages/assets/site.css` |
| Dark background | `#19252f` | `pages/assets/site.css` |
| Light text | `#fff` | catalog and module controls |

## Surfaces, geometry, and motion

| Token / role | Value | Source |
| --- | --- | --- |
| `--fk-content-width` | `1600px` | `pages/assets/fachkompass.css` |
| Current liquid catalog content width | `1440px` | `pages/assets/site.css` |
| Card radius | `18px` / `1.5rem` | `pages/assets/fachkompass.css`, `pages/assets/site.css` |
| Hero radius | `24px` / `2rem` | `pages/assets/fachkompass.css`, `pages/assets/site.css` |
| Glass surface | `rgba(255,255,255,.72)` | `pages/assets/site.css` |
| Glass border | `rgba(87,105,110,.25)` | `pages/assets/site.css` |
| Focus outline | `3px` with blue, emerald, or mint | catalog/module styles |
| Common transition range | `.15s–.35s` | module styles |
| Reduced motion | `prefers-reduced-motion` media queries | catalog/module styles |

## Component rules observed

- Header uses a restrained brand row with a high-contrast theme control.
- Cards are standalone learning destinations: show category, title, explanation, and primary action without hover-only content.
- Filters are pill-shaped buttons with selected state, visible focus, and a count/empty message.
- Primary actions use blue, navy, or accent fills; secondary actions use pale blue or glass surfaces.
- Motion may reinforce selection and reveal, but must preserve a complete static reading path and honor reduced-motion preferences.
- Responsive layouts allow card titles and actions to wrap; touch targets stay around 44px when space permits.
