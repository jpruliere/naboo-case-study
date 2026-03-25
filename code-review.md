# Code review

In the following document, I have made the distinction between small improvements that need only a few minutes to apply and bring quality, clarity or simplicity to the codebase on one side; and on the other, bigger improvements that come with tradeoffs and/or some level of risk and that should be carefully considered before applying.

Unless stated otherwise, I have only implemented the small improvements.

## Back-end

### Good practices

- The scope-based architecture is great for such a small project, each scope (e.g. `auth`, `user`, `activity`) is used to name the folder and prefix most of the files it contains, so it is easy to find the file you are looking for.
- And the naming convention, very classical and efficient, also helps identifying which file you should be looking for, with the use of suffixes such as `resolver`, `service` etc.
- The code-first approach of GQL schema generation is quite approriate here since the schema is very basic and only meant for a unique client.
- Though it provides very little control over how you want to handle errors, the use of `class-validator` decorators and the `ValidationPipe` is a quick and easy win for input validation.
- The split between `BaseAppModule` and `AppModule` enables easy e2e testing, though it could also be done using the chainable `overrideModule` method directly on the `TestingModule` (done in Small improvements below).

### Small improvements

- Remove the exposed `password` field from the schema, even if it is encrypted, it doesn't serve any purpose except reveal some info about the encryption method.
- Obfuscate sign in/sign up errors to prevent enumeration attacks. At sign up, if the user exists, return a simpler payload (it is ignored by the front-end anyway), redirect to the sign in form all the same and send an email to the user to remind them that they already have an account. At sign in, blend all messages (here, _user not found_ and _wrong password_) into a generic one.
- Don't expose the playground in production.
- Trigger seeding with a command rather than at each boot, to prevent giving access to an admin account with a hardcoded password. 
- Use exact matching for dependencies versions to prevent a chain reaction if a patch/minor update of a dependency introduces a bug, a regression or an unforeseen breaking change.
- Add a minimalist `docker-compose.yml` to speed up developer onboarding.
- Use flags in the `docker-compose` commands to smoothen developer experience.
- Pin Node version to the one used in prod and use the same `@types/node` package version.
- Remove type assertions (or use const assertion instead) when they are not needed.
- Use the same version for dependencies that are linked together (here some Nest packages that have a shared versioning).
- Override Mongoose module in tests rather than splitting the app module in two, and use `onModuleDestroy` hook to close the connection in test module.
- Harmonize the paths format in imports (some are absolute, others are relative).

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

**Raise test coverage**

The tests coverage is very poor, features should at least have some basic unit tests and more e2e scenarios could be written (right now, it is only testing a simple happy path).

There is no real tradeoff here but it is a big task, though AI can help tremendously, at least to write the necessary boilerplate.

**Use a data loader to prevent N+1 performance issues**

Since Mongoose's population is used to link an activity to its user, an additional back and forth with the database is done for each activity that is fetched (if the field is queried). This could be mitigated by implementing a data loader pattern that caches each reference then fetch all documents in one go.

A paginator could also be a good addition to maintain readability on the front-end when the activities collection grows beyond ~20 items. I'm mentioning it here because it would partially mitigate the N+1 issue by capping the N value to the maximum page size but it is not a fix: for example, if a bot runs paginated queries very quickly, it could still damage the application.

**Add structured logging with context, inputs, errors etc.**

Currently, the only logged message in the whole application is a message in the seed service for activities if they are inserted. It should be used more globally to provide useful feedback to developers. A decorator could be used to automate this and provide good traceability. To enable data parsing using tools like Loki or Datadog, JSON logs should be favored.

**(Optional) Use clean architecture to limit repetitive imports and the number of modules overall**

This is an opinionated improvement but I find Nest modules not very developer-friendly, mainly because they generate some unspecific error messages that take time and energy to investigate and fix. By separating the application into layers, we create some extra files to define types that serve as interfaces/adapters between layers but essential modules like auth and Mongoose are only exported once from the infrastructure layer module and they are made available everywhere by importing this module in the business layer once.

The risk here is quite small because any missing module can be easily spotted even with shallow tests, but the most significant change is for the developer team if there is one, as it needs to be a collective decision that everyone accepts and wants to enforce.

**(Optional) Use SQL for the data persistence**

For now, the application only manipulates users and activities. But when it grows, it becomes more dangerous to keep using an untyped store like Mongo because any human error can compromise the information system by inserting dirty data in it. In contrast, using a strongly typed system like a RDBMS offers some security by not letting you insert unknown properties or badly typed ones for example. Performance concerns were also an argument in favor of schema-less systems but it is less true now with all majors SQL engines having great indexes and Mongo being less and less fast due to features bringing overhead.

Like the GraphQL refactoring, this one also contains a risk of regression but it is also a time-consuming update (the later it is done, the more time it will take) and it brings 0 business value aside from an added layer of security. I would still recommend it if the application's info system is meant to grow, which is not the case here obviously.

## Front-end

### Good practices

- Architecture is very clear once again, files can be found in a predictable place.
- The `@` alias set in TypeScript is a great alternative to relative paths, especially when the files are in deeper folders, it makes the paths more readable.
- GraphQL schema is kept in sync with a clever script that fetches the schema from the back-end via introspection.
- The high order components are a clean abstraction of the necessity of being authenticated.
- The `ActivityFragment` type being imported in the Activity component directly from the generated types is very clever since data only ever come from GQL queries.
- The tests for `PageTitle` are clear and very readable with the presence of the helper functions defined at the beginning of the file. 

### Small improvements

- The JWT token is stored in `localStorage` which makes it vulnerable to XSS attacks. Since the server returns a cookie and Apollo client is configured to include it in requests, we don't need to store it anywhere.
- French and english are mixed, both in the code (tests are written in french) and in the UI (some labels in the signup form are in english).
- The "toasts" messages disappear too quickly, even if the message is short, the user should be given enough time to react to the notification presence then read it at least once or twice. I extended the timeout to 3s arbitrarily, this could be configurable with an environment variable.
- The `eslint-disable-next-line` comment does not seem to serve any purpose, I think it might have been useful with a prior version of React, probably because `router` is not listed in the dependencies of the `useEffect` hook.
- The backend url was hardcoded in the Apollo client configuration object, which will most likely cause problems in production environments.

### Bigger improvements

**Protect routes on server side**

Currently, on pages protected by `withAuth`, the page is first rendered then an effect hook redirects to the sign in page. The protection should happen on the server using `getServerSideProps`: the graphQL request should return an error based on the JWT value. It is already done in `my-activities.tsx` but only because it doesn't have any sense without precising whose activities should be fetched.

**Display less generic error messages**

Except for obfuscation reasons, the error messages from the back-end should be as precise as possible, currently they are all unused and `snackbar.error("Une erreur est survenue");` is called each time. The user should at least be aware of the nature of the error (network error, business error).

**(Optional) Think as early as possible about i18n**

The UI is in french for now but the back-end errors (all in english) seem to indicate a will to internationalize the app. An i18n tool should be chosen as early as possible as it is quite a big refactor.

**Raise test coverage**

Same as the back-end part, some tests could be written to cover contexts (mostly `authContext`, though the mutations are tested on back-end side, the evolution of the context state could be tested to make sure it clicks with the expectations), the HOCs and the main pages.

Once again, using AI to draft the boilerplate and write the test scenarios could help gain some time.