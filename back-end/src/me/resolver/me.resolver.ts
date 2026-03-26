import { Context, Query, Resolver, ResolveField, Parent, Args, Mutation } from '@nestjs/graphql';
import { UserService } from '../../user/user.service';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/auth.guard';
import { User } from '../../user/user.schema';
import { ContextWithJWTPayload } from '../../auth/types/context';

@Resolver('Me')
export class MeResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => User)
  @UseGuards(AuthGuard)
  async getMe(@Context() context: ContextWithJWTPayload): Promise<User> {
    // the AuthGard will add the user to the context
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    return this.userService.getById(context.jwtPayload.id);
  }

  @Mutation(() => User)
  @UseGuards(AuthGuard)
  async addBookmark(
    @Context() context: ContextWithJWTPayload,
    @Args('activityId') activityId: string,
  ): Promise<User> {
    return this.userService.addBookmark(context.jwtPayload.id, activityId);
  }

  @Mutation(() => User)
  @UseGuards(AuthGuard)
  async removeBookmark(
    @Context() context: ContextWithJWTPayload,
    @Args('activityId') activityId: string,
  ): Promise<User> {
    return this.userService.removeBookmark(context.jwtPayload.id, activityId);
  }

  @Mutation(() => User)
  @UseGuards(AuthGuard)
  async reorderBookmarks(
    @Context() context: ContextWithJWTPayload,
    @Args('orderedIds', { type: () => [String] }) orderedIds: string[],
  ): Promise<User> {
    return this.userService.reorderBookmarks(context.jwtPayload.id, orderedIds);
  }
}
