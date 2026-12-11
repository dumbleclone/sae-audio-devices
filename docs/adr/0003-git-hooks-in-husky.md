# Every git hook lives in `.husky/`, including the branch guard

As in allonfire, husky owns `core.hooksPath` (`.husky/_`) and runs these hooks:

- **`pre-commit`**: lint-staged, then `pnpm check`.
- **`commit-msg`**: commitlint.
- **`post-commit`**: the graphify update.
- **`pre-push`**: the `/iso-init-repo` branch guard. It moved out of
  `.githooks/pre-push` and keeps its markers, so `/iso-init-repo` can still
  find it and replace it in place.

`.githooks/` is gone. Before this change `core.hooksPath` was never set, so no
hook in `.githooks/` actually ran. Having two hook folders would mean one of
them is always silently off.
