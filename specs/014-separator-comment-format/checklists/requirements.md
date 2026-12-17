# Specification Quality Checklist: 区切りコメントの形式 `//---< 名前 >---` の検討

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

- clarify の 4 問に答えが出た（2026-12-18）: 現在の形式は置き換える（既存のコードの直しは求めない）、範囲は `common` と `cpp` の両方（全言語）、理由は見分けやすさだけ、書き方は実際の例 `//---< Screen >---` と文の説明（置き換えの記号は使わない）。決まっていない点は 0 件。次は `/speckit-plan`。
