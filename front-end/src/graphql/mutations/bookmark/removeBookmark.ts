import gql from "graphql-tag";
import ActivityFragment from "@/graphql/fragments/activity";

const RemoveBookmark = gql`
  mutation RemoveBookmark($activityId: String!) {
    removeBookmark(activityId: $activityId) {
      id
      bookmarks {
        ...Activity
      }
    }
  }
  ${ActivityFragment}
`;

export default RemoveBookmark;
