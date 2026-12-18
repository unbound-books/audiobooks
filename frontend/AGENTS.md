# Frontend

These rules replace the backend architecture rules inside `frontend/`. Keep it simple.

Data > Functions > Components.

## Dependency rules

- `core` imports nothing from the other folders, React or the browser.
- `presentation` imports only `core`.
- `io` imports only `core`, and never React.
- Only `ui` imports React.

## Core

- State is plain, serializable data.
- Events are pure functions named with a verb, taking the state and the event and returning the next state.
- Bigger behaviours are composed from smaller events.

## Presentation

- Projections are pure functions.
- If a component has to dig into data to get a value, write a projection.

## UI

- Components are context free: they receive ready-made values and know nothing about the shape of our data.
- Containers only pass what happens to the core and hand projections to components.
- Loading data and every other side effect goes through a hook.
- Hooks only connect React to functions in `io`. The work is done in those functions, so that React can be replaced.
- Responses are translated to our own types before they leave `io`.

## Orchestrators

- A container, page or component that has dependencies (hooks, projections, other components) is an orchestrator. It is written declaratively, as named parts that say what is shown and what happens.
- The imperative detail (state, refs, effects, DOM, event handling) lives in the leaves: a small component, a hook or a function in `io`.

## Testing

- `core` and `presentation` are tested as plain functions: input in, output out.
- Don't render components or simulate clicks to test behaviour.

## Don't

- Don't add layers, folders or events that nothing needs yet.
- Don't write comments that say what the code does, or that refer to the task, the conversation or what comes later ("for now", "until"). If code needs a comment to be understood, make the code clearer. A comment says why, and is rare.
