import gql from "graphql-tag";
import ActivityFragment from "@/graphql/fragments/activity";

const ReorderBookmarks = gql`
  mutation ReorderBookmarks($orderedIds: [String!]!) {
    reorderBookmarks(orderedIds: $orderedIds) {
      id
      bookmarks {
        ...Activity
      }
    }
  }
  ${ActivityFragment}
`;

export default ReorderBookmarks;
