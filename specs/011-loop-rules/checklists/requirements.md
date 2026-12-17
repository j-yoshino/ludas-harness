# Specification Quality Checklist: ループの書き方の規則（C++ と C#）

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

- 対象の言語（Issue 85）、公式規約との食い違いの記録の置き場所、ES.87 の例外の書き方、`do` を使う無限ループ、エンジンごとの例外は、Issue の「決めてほしいこと」なので、Edge Cases と Assumptions に「clarify で決める」と書いた（マーカーは付けていない。機能 010 と同じ扱い）。次は `/speckit-clarify`。
- 規則の内容（`while (1)` など）は、この機能の成果そのものなので、仕様に書いた。置き場所や手順などの実装方法は書いていない。
