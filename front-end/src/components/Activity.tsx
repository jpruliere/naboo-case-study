import { ActivityFragment } from "@/graphql/generated/types";
import { useAuth, useBookmark } from "@/hooks";
import { useGlobalStyles } from "@/utils";
import { ActionIcon, Badge, Button, Card, Grid, Group, Image, Text, Tooltip } from "@mantine/core";
import { IconBookmarkFilled, IconBookmark } from "@tabler/icons-react";
import Link from "next/link";

interface ActivityProps {
  activity: ActivityFragment;
}

export function Activity({ activity }: ActivityProps) {
  const { classes } = useGlobalStyles();
  const { user } = useAuth();
  const { bookmarkedIds, toggle, isLoading } = useBookmark();

  const isBookmarked = bookmarkedIds.has(activity.id);

  return (
    <Grid.Col span={4}>
      <Card shadow="sm" padding="lg" radius="md" withBorder>
        <Card.Section>
          <Image
            src="https://dummyimage.com/480x4:3"
            height={160}
            alt="random image of city"
          />
        </Card.Section>

        <Group position="apart" mt="md" mb="xs">
          <Text weight={500} className={classes.ellipsis} style={{ flex: 1 }}>
            {activity.name}
          </Text>
          {user && (
            <Tooltip
              label={isBookmarked ? "Retirer des favoris" : "Ajouter aux favoris"}
              withArrow
            >
              <ActionIcon
                onClick={() => toggle(activity.id)}
                loading={isLoading}
                color={isBookmarked ? "teal" : "gray"}
                variant={isBookmarked ? "light" : "subtle"}
                aria-label={
                  isBookmarked ? "Retirer des favoris" : "Ajouter aux favoris"
                }
              >
                {isBookmarked ? (
                  <IconBookmarkFilled size="1.1rem" />
                ) : (
                  <IconBookmark size="1.1rem" />
                )}
              </ActionIcon>
            </Tooltip>
          )}
        </Group>

        <Group mt="md" mb="xs">
          <Badge color="pink" variant="light">
            {activity.city}
          </Badge>
          <Badge color="yellow" variant="light">
            {`${activity.price}€/j`}
          </Badge>
        </Group>

        <Text size="sm" color="dimmed" className={classes.ellipsis}>
          {activity.description}
        </Text>

        <Link href={`/activities/${activity.id}`} className={classes.link}>
          <Button variant="light" color="blue" fullWidth mt="md" radius="md">
            Voir plus
          </Button>
        </Link>
      </Card>
    </Grid.Col>
  );
}
