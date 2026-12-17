# Specification Quality Checklist: 無名名前空間を使わない規則（C++）

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-12-17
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

- clarify の 4 問に答えが出た（2026-12-17）: 置き場所は `rules/cpp/`、名前は例のみ（`Info` は固定しない）、ファイルスコープの `static` も対象、SF.22 との食い違いは規則の節の中（`SOURCE.md` は変えない）。決まっていない点は 0 件。次は `/speckit-plan`。
- C++ のコード（`namespace`、`constexpr`）は、規則の内容そのものなので、仕様に書いた。置き場所や手順などの実装方法は書いていない。
- SF.22 と Epic の規約の内容は、Issue と既存の要約に基づく。規則に書く主張は、plan で公式の原文を確かめてから、確かめられた内容だけにする（機能 011 と同じ）。
