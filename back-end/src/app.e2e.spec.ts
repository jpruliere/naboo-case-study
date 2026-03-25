import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import { AppModule } from './app.module';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { TestModule } from './test/test.module';
import { MongooseModule } from '@nestjs/mongoose';

type TestUser = {
  email: string;
  password: string;
};

type AuthenticatedTestUser = TestUser & {
  jwt: string;
};

describe('App e2e', () => {
  let app: INestApplication;

  let createUser: () => Promise<TestUser>;
  let createAuthenticatedUser: () => Promise<AuthenticatedTestUser>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideModule(MongooseModule)
    .useModule(TestModule)
    .compile();

    app = module.createNestApplication();
    await app.init();

    createUser = async (): Promise<TestUser> => {
      const email = randomUUID() + '@test.com';
      const password = randomUUID();

      const signUpResponse = await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              register(signUpInput:{ email: "${email}", password: "${password}", firstName: "firstName", lastName: "lastName" })
            }
          `,
        })
        .expect(200);

      expect(signUpResponse.status).toBe(200);
      expect(signUpResponse.body.data.register).toBe(true);

      return { email, password };
    };

    createAuthenticatedUser = async (): Promise<AuthenticatedTestUser> => {
      const { email, password } = await createUser();

      const signInResponse = await request(app.getHttpServer())
        .post('/graphql')
        .send({
          query: `
            mutation {
              login(signInInput:{ email: "${email}", password: "${password}" }) {
                access_token
              }
            }
          `,
        })
        .expect(200);

      expect(signInResponse.status).toBe(200);
      const jwt = signInResponse.body.data.login.access_token;
      expect(jwt).toEqual(expect.any(String));

      return { email, password, jwt };
    }
  });

  afterEach(async () => {
    await app.close();
  });
  
  it('app should be defined', () => {
    expect(app).toBeDefined();
  });

  test('sign-up, sign-in, getMe', async () => {
    const { email, jwt } = await createAuthenticatedUser();

    const getMeResponse = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          query {
            getMe {
              id
              email
              firstName
              lastName
            }
          }
        `,
      })
      .expect(200);

    expect(getMeResponse.body.data.getMe).toMatchObject({
      id: expect.any(String),
      email,
      firstName: 'firstName',
      lastName: 'lastName',
    });
  });

  test('bookmarks — add, consult, reorder, remove', async () => {
    const { jwt } = await createAuthenticatedUser();

    const createActivity = async (name: string) =>
      request(app.getHttpServer())
        .post('/graphql')
        .set('jwt', jwt)
        .send({
          query: `
            mutation {
              createActivity(createActivityInput: {
                name: "${name}",
                city: "Dijon",
                description: "Test",
                price: 42
              }) { id name }
            }
          `,
        });

    const activityA = (await createActivity('Activity A')).body.data.createActivity;
    const activityB = (await createActivity('Activity B')).body.data.createActivity;

    const addBookmark = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            addBookmark(activityId: "${activityA.id}") {
              bookmarks { id name }
            }
          }
        `,
      });

    expect(addBookmark.body.data.addBookmark.bookmarks).toHaveLength(1);
    expect(addBookmark.body.data.addBookmark.bookmarks[0].id).toBe(activityA.id);

    await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            addBookmark(activityId: "${activityB.id}") {
              bookmarks { id }
            }
          }
        `,
      });

    const getMeResponse = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          query {
            getMe {
              bookmarks { id name }
            }
          }
        `,
      });

    expect(getMeResponse.body.data.getMe.bookmarks).toHaveLength(2);
    const insertOrder = getMeResponse.body.data.getMe.bookmarks;
    expect(insertOrder[0].id).toBe(activityA.id);
    expect(insertOrder[1].id).toBe(activityB.id);

    const reorderResponse = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            reorderBookmarks(orderedIds: ["${activityB.id}", "${activityA.id}"]) {
              bookmarks { id }
            }
          }
        `,
      });

    const reordered = reorderResponse.body.data.reorderBookmarks.bookmarks;
    expect(reordered[0].id).toBe(activityB.id);
    expect(reordered[1].id).toBe(activityA.id);

    const removeResponse = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            removeBookmark(activityId: "${activityA.id}") {
              bookmarks { id }
            }
          }
        `,
      });

    const remaining = removeResponse.body.data.removeBookmark.bookmarks;
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(activityB.id);
  });

  test('bookmarks — unauthenticated', async () => {
    const response = await request(app.getHttpServer())
      .post('/graphql')
      .send({
        query: `
          mutation {
            addBookmark(activityId: "activityId") {
              bookmarks { id }
            }
          }
        `,
      });

    expect(response.body.errors[0].extensions.code).toBe('UNAUTHENTICATED');
  });

  test('bookmarks — reorder invalid ids', async () => {
    const { jwt } = await createAuthenticatedUser();

    const response = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            reorderBookmarks(orderedIds: ["unknownId"]) {
              bookmarks { id }
            }
          }
        `,
      });

    expect(response.body.errors).toBeDefined();
  });

  test('bookmarks — add twice', async () => {
    const { jwt } = await createAuthenticatedUser();

    const activityResponse = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({
        query: `
          mutation {
            createActivity(createActivityInput: {
              name: "Activity",
              city: "Dijon",
              description: "Test",
              price: 10
            }) { id }
          }
        `,
      });

    const activityId = activityResponse.body.data.createActivity.id;

    await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({ query: `mutation { addBookmark(activityId: "${activityId}") { bookmarks { id } } }` });

    const secondAdd = await request(app.getHttpServer())
      .post('/graphql')
      .set('jwt', jwt)
      .send({ query: `mutation { addBookmark(activityId: "${activityId}") { bookmarks { id } } }` });

    // $addToSet garantit pas de doublon
    expect(secondAdd.body.data.addBookmark.bookmarks).toHaveLength(1);
  });
});
