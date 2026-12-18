# Specification Quality Checklist: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-18
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

- Issue がないため、背景は anvil-harness 0.6.0 の CHANGELOG と、ludas-harness の既存の一覧から書いた。
- clarify の 2 問に答えた: (1) 導入先に残る 1 件は、setup が外す（外れた項目だけ。ユーザーが足したほかの設定は消さない）。(2) 一覧の変更は、CHANGELOG.md の要約だけで伝える（check-update は変えない）。決まっていない点は 0 件。基準の版の食い違いを見張る仕組みの有無と、外れた項目の一覧の持ち方は、plan で調べる。
- 次は `/speckit-plan`。
