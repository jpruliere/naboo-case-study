import gql from "graphql-tag";
import ActivityFragment from "@/graphql/fragments/activity";

const AddBookmark = gql`
  mutation AddBookmark($activityId: String!) {
    addBookmark(activityId: $activityId) {
      id
      bookmarks {
        ...Activity
      }
    }
  }
  ${ActivityFragment}
`;

export default AddBookmark;
