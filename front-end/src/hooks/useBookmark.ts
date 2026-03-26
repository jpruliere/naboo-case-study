import AddBookmark from "@/graphql/mutations/bookmark/addBookmark";
import RemoveBookmark from "@/graphql/mutations/bookmark/removeBookmark";
import ReorderBookmarks from "@/graphql/mutations/bookmark/reorderBookmarks";
import {
  AddBookmarkMutation,
  AddBookmarkMutationVariables,
  ActivityFragment,
  RemoveBookmarkMutation,
  RemoveBookmarkMutationVariables,
  ReorderBookmarksMutation,
  ReorderBookmarksMutationVariables,
} from "@/graphql/generated/types";
import GetUser from "@/graphql/queries/auth/getUser";
import { useSnackbar } from "@/hooks/useSnackbar";
import { useMutation } from "@apollo/client";
import { useAuth } from "./useAuth";

export function useBookmark() {
  const { user } = useAuth();
  const snackbar = useSnackbar();

  const bookmarkedIds = new Set(user?.bookmarks.map((b) => b.id) ?? []);

  const refetchUser = { refetchQueries: [{ query: GetUser }] };

  const [addBookmark, { loading: addLoading }] = useMutation<
    AddBookmarkMutation,
    AddBookmarkMutationVariables
  >(AddBookmark, refetchUser);

  const [removeBookmark, { loading: removeLoading }] = useMutation<
    RemoveBookmarkMutation,
    RemoveBookmarkMutationVariables
  >(RemoveBookmark, refetchUser);

  const [reorderBookmarks, { loading: reorderLoading }] = useMutation<
    ReorderBookmarksMutation,
    ReorderBookmarksMutationVariables
  >(ReorderBookmarks, refetchUser);

  const toggle = async (activityId: string) => {
    try {
      if (bookmarkedIds.has(activityId)) {
        await removeBookmark({ variables: { activityId } });
      } else {
        await addBookmark({ variables: { activityId } });
      }
    } catch {
      snackbar.error("Une erreur est survenue");
    }
  };

  const reorder = async (orderedActivities: ActivityFragment[]) => {
    try {
      await reorderBookmarks({
        variables: { orderedIds: orderedActivities.map((a) => a.id) },
      });
    } catch {
      snackbar.error("Une erreur est survenue");
    }
  };

  return {
    bookmarkedIds,
    toggle,
    reorder,
    isLoading: addLoading || removeLoading || reorderLoading,
  };
}
