# Code review

## Small improvements

- Use exact matching for dependencies versions to prevent a chain reaction if a patch/minor update of a dependency introduces a bug, a regression or an unforeseen breaking change.
- Add a minimalist `docker-compose.yml` to speed up developer onboarding.
- Use flags in the `docker-compose` commands to smoothen developer experience.
- Pin Node version to the one used in prod and use the same `@types/node` package version.