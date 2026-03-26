import gql from "graphql-tag";
import ActivityFragment from "@/graphql/fragments/activity";

const GetUser = gql`
  query GetUser {
    getMe {
      id
      firstName
      lastName
      email
      bookmarks {
        ...Activity
      }
    }
  }
  ${ActivityFragment}
`;

export default GetUser;