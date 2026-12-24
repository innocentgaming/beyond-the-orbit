# Project Rules

## Git Authorship
1. All commits and pushes must be under Aditya Yadav's name only:
   - `git config user.name "Aditya Yadav"`
   - `git config user.email "aadiyadav1706@gmail.com"`
2. Do not add `Co-authored-by`, `Generated with`, or tool attribution to commit messages, code, comments, README, or package files.
3. Keep `.git/hooks/commit-msg` active to reject commit messages containing `Co-authored-by` or `Generated with`.

## Pre-Commit Checks
- Run `npm run build` and check `git status` before committing.
- Never stage `.env` files, keys, `node_modules`, or `.next`.
- Use short, clear commit messages describing the change.
- Verify with `git log -1 --format="%an <%ae> | %cn <%ce>%n%B"` before pushing.
- Push normally; never use `--force`.
- If any check fails, stop and report what failed instead of pushing.
