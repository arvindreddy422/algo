## Guide

Low-level design (LLD) rounds ask for an object model a teammate could extend on Monday, plus a hot path that is real code. Boxes with no behavior do not finish the round.

This cheat sheet mirrors the printable Python LLD daily revision notes: the clock, UML you can sketch, OOP and SOLID with code, twelve patterns, a grab-map, and the systems that show up in interviews.

### How to practice

1. Cover the answer or hint column.
2. Say the sentence out loud (pattern, relationship, or scorecard signal).
3. Retype one class or hot-path function on a blank file.
4. Redraw one system's classes without looking.

A full mock is 40–60 minutes: clarify, scope, model, sequence, code the rejection path, then take one extension.

### What interviewers score

| Signal | Hire-shaped |
| --- | --- |
| Clarify | actors, success path, the rule you were unsure about |
| Scope | five requirements, two explicit skips |
| Model | nouns, verbs, has-a versus is-a, lifetimes |
| Patterns | at most two, each tied to a requirement |
| Sequence | one success path, messages in order |
| Code | the hot path, including the rejection |
| Extend | a new class or strategy, not a rewrite |

### Pattern grab map

| You see | You grab |
| --- | --- |
| swap the fee, match, or shipper | Strategy |
| tell many objects that something happened | Observer |
| legal next step depends on lifecycle | State |
| build the right class from a type code | Factory method |
| a set of parts that must match | Abstract factory |
| many optional fields, validate at the end | Builder |
| add behavior in combinations | Decorator |
| old method name, new library | Adapter |
| one call should hide several services | Facade |
| undo, queue, or audit a request | Command |
| same steps, one step varies | Template method |
| a closed set of statuses | `enum.Enum`, changed in one method |

### Same card for every system

Actors → what you will build → what you will skip → the model → the pattern → the hot path → the extension. Code the hot path. Name the rest.
