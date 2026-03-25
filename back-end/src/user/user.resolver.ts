import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { Activity } from '../activity/activity.schema';
import { ActivityService } from '../activity/activity.service';
import { User } from './user.schema';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly activityService: ActivityService) {}

  @ResolveField(() => [Activity])
  @UseGuards(AuthGuard)
  async bookmarks(@Parent() user: User): Promise<Activity[]> {
    if (!user.bookmarks?.length) return [];

    const ids = user.bookmarks.map((id) => id.toString());
    const activities = await this.activityService.findByIds(ids);

    const activityMap = new Map(activities.map((a) => [a.id.toString(), a]));
    return ids.flatMap((id) => {
      const activity = activityMap.get(id);
      return activity ? [activity] : [];
    });
  }
}