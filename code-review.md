# Code review

In the following document, I have made the distinction between small improvements that need only a few minutes to apply and bring quality, clarity or simplicity to the codebase on one side; and on the other, bigger improvements that come with tradeoffs and/or some level of risk and that should be carefully considered before applying.

Unless stated otherwise, I have only implemented the small improvements.

## Back-end

### Small improvements

- Use exact matching for dependencies versions to prevent a chain reaction if a patch/minor update of a dependency introduces a bug, a regression or an unforeseen breaking change.
- Add a minimalist `docker-compose.yml` to speed up developer onboarding.
- Use flags in the `docker-compose` commands to smoothen developer experience.
- Pin Node version to the one used in prod and use the same `@types/node` package version.
- Remove type assertions (or use const assertion instead) when they are not needed.

### Bigger improvements

**Return expected errors as typed entities in the GraphQL schema**

Some application errors can be expected (e.g. User not found at sign in, password too short at sign up, negative price at activity creation) and because GraphQL errors are not part of the schema, they are not typed by default. But by including them in the schema as response payloads, any consumer can more easily map useful info to their UI when they happen.

The only tradeoff here is a breaking change when implementing these new types but it can be mitigated by using a dedicated `v2` endpoint or a dedicated header for example, then deprecating the old version when all clients have migrated successfully. Here there is only one client, so I'll implement that on a separate branch.

**Rename fields in the GraphQL schema to follow Apollo naming conventions**

- Root queries should not have a `get` prefix to create consistency between root fields and nested ones.
- Mutations results should be suffixed with `Payload` or `Response`.
  - In the process, `SignInDto` would become `SignInResponse` which does not expose a technical aspect of the implementation anymore (=the object being a DTO).
- Consistently use camelCase for fields (`access_token` becomes `accessToken`).

The tradeoff here is a risk of regression on insufficiently tested parts of the schema because the renaming is a massive breaking change.

**(Optional) Use clean architecture to limit repetitive imports and the number of modules overall**

This is an opinionated improvement but I find Nest modules not very developer-friendly, mainly because they generate some unspecific error messages that take time and energy to investigate and fix. By separating the application into layers, we create some extra files to define types that serve as interfaces/adapters between layers but essential modules like auth and Mongoose are only exported once from the infrastructure layer module and they are made available everywhere by importing this module in the business layer once.

The risk here is quite small because any missing module can be easily spotted even with shallow tests, but the most significant change is for the developer team if there is one, as it needs to be a collective decision that everyone accepts and wants to enforce.

**(Optional) Use SQL for the data persistence**

For now, the application only manipulates users and activities. But when it grows, it becomes more dangerous to keep using an untyped store like Mongo because any human error can compromise the information system by inserting dirty data in it. In contrast, using a strongly typed system like a RDBMS offers some security by not letting you insert unknown properties or badly typed ones for example. Performance concerns were also an argument in favor of schema-less systems but it is less true now with all majors SQL engines having great indexes and Mongo being less and less fast due to features bringing overhead.

Like the GraphQL refactoring, this one also contains a risk of regression but it is also a time-consuming update (the later it is done, the more time it will take) and it brings 0 business value aside from an added layer of security. I would still recommend it if the application's info system is meant to grow, which is not the case here obviously.