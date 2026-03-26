import { ActivityFragment } from "@/graphql/generated/types";
import { useBookmark } from "@/hooks";
import { useGlobalStyles } from "@/utils";
import {
  ActionIcon,
  Badge,
  Flex,
  Group,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  IconBookmarkFilled,
  IconGripVertical,
  IconLink,
} from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface BookmarkListProps {
  initialBookmarks: ActivityFragment[];
}

export function BookmarkList({ initialBookmarks }: BookmarkListProps) {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const { toggle, reorder, isLoading } = useBookmark();
  const dragIndex = useRef<number | null>(null);
  const dragOverIndex = useRef<number | null>(null);

  // Sync when bookmarks change externally (after refetch)
  useEffect(() => {
    setBookmarks(initialBookmarks);
  }, [initialBookmarks]);

  const handleDragStart = (index: number) => {
    dragIndex.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOverIndex.current = index;
    if (dragIndex.current === null || dragIndex.current === index) return;

    const updated = [...bookmarks];
    const dragged = updated.splice(dragIndex.current, 1)[0];
    updated.splice(index, 0, dragged);
    dragIndex.current = index;
    setBookmarks(updated);
  };

  const handleDragEnd = () => {
    reorder(bookmarks);
    dragIndex.current = null;
    dragOverIndex.current = null;
  };

  if (bookmarks.length === 0) {
    return (
      <Text color="dimmed" size="sm" mt="md">
        Aucun favori pour l'instant. Parcourez les activités et ajoutez-en
        avec le{" "}
        <IconBookmarkFilled
          size="0.9rem"
          style={{ verticalAlign: "middle" }}
        />{" "}
        !
      </Text>
    );
  }

  return (
    <Flex direction="column" gap="xs" mt="md">
      {bookmarks.map((activity, index) => (
        <BookmarkItem
          key={activity.id}
          activity={activity}
          onDragStart={() => handleDragStart(index)}
          onDragEnter={() => handleDragEnter(index)}
          onDragEnd={handleDragEnd}
          onRemove={() => toggle(activity.id)}
          isLoading={isLoading}
        />
      ))}
      <Text size="xs" color="dimmed" mt="xs">
        Glissez-déposez pour réordonner vos favoris.
      </Text>
    </Flex>
  );
}

interface BookmarkItemProps {
  activity: ActivityFragment;
  onDragStart: () => void;
  onDragEnter: () => void;
  onDragEnd: () => void;
  onRemove: () => void;
  isLoading: boolean;
}

function BookmarkItem({
  activity,
  onDragStart,
  onDragEnter,
  onDragEnd,
  onRemove,
  isLoading,
}: BookmarkItemProps) {
  const { classes } = useGlobalStyles();

  return (
    <Group
      draggable
      onDragStart={onDragStart}
      onDragEnter={onDragEnter}
      onDragEnd={onDragEnd}
      onDragOver={(e) => e.preventDefault()}
      position="apart"
      sx={(theme) => ({
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        borderRadius: theme.radius.md,
        border: "1px solid lightgrey",
        cursor: "grab",
        userSelect: "none",
        "&:active": { cursor: "grabbing" },
      })}
    >
      <Group spacing="sm" style={{ flex: 1, minWidth: 0 }}>
        <IconGripVertical size="1rem" color="gray" style={{ flexShrink: 0 }} />
        <Flex direction="column" style={{ minWidth: 0 }}>
          <Text weight={500} size="sm" lineClamp={1}>
            {activity.name}
          </Text>
          <Group spacing={6} mt={2}>
            <Badge color="pink" variant="light" size="xs">
              {activity.city}
            </Badge>
            <Badge color="yellow" variant="light" size="xs">
              {activity.price}€/j
            </Badge>
          </Group>
        </Flex>
      </Group>

      <Group spacing="xs" style={{ flexShrink: 0 }}>
        <Tooltip label="Voir l'activité" withArrow>
          <ActionIcon
            component={Link}
            href={`/activities/${activity.id}`}
            className={classes.link}
            variant="subtle"
            color="blue"
            size="sm"
          >
            <IconLink size="1rem" />
          </ActionIcon>
        </Tooltip>
        <Tooltip label="Retirer des favoris" withArrow>
          <ActionIcon
            onClick={onRemove}
            loading={isLoading}
            variant="subtle"
            color="red"
            size="sm"
            aria-label="Retirer des favoris"
          >
            <IconBookmarkFilled size="1rem" />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Group>
  );
}
