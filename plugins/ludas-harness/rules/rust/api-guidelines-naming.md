---
type: Guideline Summary
description: "Condensed naming rules from the Rust API Guidelines."
paths:
  - "**/*.rs"
sources:
  - resource: "https://rust-lang.github.io/api-guidelines/naming.html"
    title: "Rust API Guidelines: Naming"
    x-ludas-license: "Apache-2.0 OR MIT"
---
# Rust — API Guidelines: naming (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with Rust specific content.
> **Source**: https://rust-lang.github.io/api-guidelines/naming.html
> **License**: Apache-2.0 OR MIT (source: Rust API Guidelines). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(C-CASE)` is the checklist ID in the Rust API Guidelines.
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.

## Casing (C-CASE)
- Follow RFC 430: UpperCamelCase for type-level items, snake_case for value-level items (C-CASE)
- Write types, traits and enum variants in UpperCamelCase (C-CASE)
- Write modules, functions, methods and local variables in snake_case (C-CASE)
- Write macro names in snake_case, invoked with a trailing `!` (C-CASE)
- Write constants and statics in SCREAMING_SNAKE_CASE (C-CASE)
- Keep type parameters short and UpperCamelCase, typically one capital such as `T` (C-CASE)
- Keep lifetime names short and lowercase, e.g. `'a` or `'src` (C-CASE)
- Treat an acronym as one word in UpperCamelCase: `Uuid`, not `UUID` (C-CASE)
- Treat a contraction as one word in UpperCamelCase: `Stdin`, not `StdIn` (C-CASE)
- Lowercase acronyms entirely inside snake_case names (C-CASE)
- In snake_case, never let a non-final word be a single letter: `btree_map`, not `b_tree_map` (C-CASE)
- A single-letter final word is acceptable, as in `PI_2` rather than `PI2` (C-CASE)
- Name general constructors `new` or `with_<detail>`; name conversion constructors `from_<other_type>` (C-CASE)
- Leave `-rs` and `-rust` out of crate names, as every crate is Rust (C-CASE)

## Conversions (C-CONV)
- Expose ad-hoc conversions as methods prefixed `as_`, `to_` or `into_` (C-CONV)
- Use `as_` for cheap, free conversions from a borrow to another borrow (C-CONV)
- Use `to_` for costly conversions, borrowed-to-borrowed or borrowed-to-owned (C-CONV)
- Also use `to_` for owned-to-owned conversions of Copy types, since nothing is consumed (C-CONV)
- Use `into_` for conversions that consume a non-Copy owned value and return an owned one (C-CONV)
- Never name a method `as_` if it does real work at runtime; pick `to_` (C-CONV)
- Never name a method `into_` unless it takes `self` by value (C-CONV)
- Expect `as_` and `into_` to lower abstraction, exposing a view or taking apart a value (C-CONV)
- Expect `to_` to stay at the same abstraction level while changing representation (C-CONV)
- Give single-value wrappers (buffering, codecs, atomics) an `into_inner()` method (C-CONV)
- Place `mut` in a conversion name where it sits in the return type: `as_mut_slice`, not `as_slice_mut` (C-CONV)

## Getters (C-GETTER)
- Name getters after the field, without a `get_` prefix: `size()`, not `get_size()` (C-GETTER)
- Name mutable getters `<field>_mut`, avoiding `get_<field>_mut`, `mut_<field>` and `get_mut_<field>` (C-GETTER)
- Use plain `get` only when one obvious thing can be fetched, like `Cell::get` (C-GETTER)
- Offer `get` and `get_mut` for checked lookups that return `Option` (C-GETTER)
- Offer unsafe `get_unchecked` and `get_unchecked_mut` for validating getters, when bounds checks matter (C-GETTER)
- Judge getter versus conversion by intent: a path accessor is a getter, so `path`, never `as_path` (C-GETTER)

## Iterators (C-ITER, C-ITER-TY)
- Give homogeneous collections `iter`, `iter_mut` and `into_iter` methods (C-ITER)
- Make `iter` yield shared references, `iter_mut` yield mutable references, `into_iter` yield owned items (C-ITER)
- Skip the `iter` trio for types that are not plain collections, like `str`, and use descriptive names (C-ITER)
- Apply the `iter` naming scheme to methods only, not to free functions (C-ITER)
- Name an iterator type after the method that returns it: `into_iter` returns `IntoIter` (C-ITER-TY)
- Give `iter` the type `Iter` and `iter_mut` the type `IterMut` (C-ITER-TY)
- Name the iterator type of `keys()` as `Keys` and of `values()` as `Values` (C-ITER-TY)
- Prefer matching iterator type names for free functions too when it reads naturally (C-ITER-TY)
- Rely on the module path to disambiguate iterator names, e.g. `vec::IntoIter` (C-ITER-TY)

## Feature names (C-FEATURE)
- Leave filler words such as `use-` and `with-` out of Cargo feature names (C-FEATURE)
- Name the optional standard library feature exactly `std`, not `use-std` or `with-std` (C-FEATURE)
- Name features like Cargo's implicit optional-dependency features: `serde`, not `with-serde` (C-FEATURE)
- Do not define negative features like `no-abc`, because features must be additive (C-FEATURE)

## Word order (C-WORD-ORDER)
- Use one word order for related names, such as verb-object-error for error types (C-WORD-ORDER)
- Write `ParseAddrError`, not `AddrParseError`, to match `ParseIntError` and siblings (C-WORD-ORDER)
- Which order you choose matters less than staying consistent within the crate (C-WORD-ORDER)
- Match the ordering used by comparable standard library names (C-WORD-ORDER)
