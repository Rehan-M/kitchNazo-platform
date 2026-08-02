import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClerkClient } from '@clerk/backend';

@Injectable()
export class ClerkAdminService {
  private readonly clerk;

  constructor(private readonly configService: ConfigService) {
    const secretKey = this.configService.get<string>('CLERK_SECRET_KEY');

    this.clerk = secretKey ? createClerkClient({ secretKey }) : null;
  }

  private ensureClient() {
    if (!this.clerk) {
      throw new Error('CLERK_SECRET_KEY is not configured');
    }

    return this.clerk;
  }

  async getUserEmail(clerkUserId: string): Promise<string | null> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    return user.emailAddresses[0]?.emailAddress ?? null;
  }

  async finalizeKitchenOwner(
    clerkUserId: string,
    data: { kitchenId: string; kitchenName: string },
  ): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        role: 'kitchen_owner',
        kitchenId: data.kitchenId,
        kitchenName: data.kitchenName,
        applicationStatus: 'approved',
        isSuspended: false,
      },
    });
  }

  /**
   * Remove kitchen dashboard access from Clerk after a kitchen is deleted
   * (or when re-applying). Preserves `admin` role if present.
   */
  async clearKitchenOwnerAccess(clerkUserId: string): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? { ...(user.publicMetadata as Record<string, unknown>) }
        : {};

    const previousRole =
      typeof existingMetadata.role === 'string' ? existingMetadata.role : null;

    delete existingMetadata.kitchenId;
    delete existingMetadata.kitchenName;

    const nextRole =
      previousRole === 'admin'
        ? 'admin'
        : previousRole === 'kitchen_owner' || previousRole === 'kitchen_staff'
          ? null
          : previousRole;

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        role: nextRole,
        kitchenId: null,
        kitchenName: null,
        applicationStatus: null,
        applicationType: null,
      },
    });
  }

  async finalizeDriver(clerkUserId: string): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        role: 'driver',
        applicationStatus: 'approved',
        isSuspended: false,
      },
    });
  }

  async markRegistrationRejected(clerkUserId: string, reason?: string): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        applicationStatus: 'rejected',
        rejectionReason: reason ?? null,
      },
    });
  }

  async clearApplicationStatus(clerkUserId: string): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        applicationStatus: null,
        applicationType: null,
        rejectionReason: null,
      },
    });
  }

  async markRegistrationPending(clerkUserId: string, type: string): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        applicationStatus: 'pending',
        applicationType: type,
      },
    });
  }

  async setSuspended(clerkUserId: string, suspended: boolean): Promise<void> {
    const clerk = this.ensureClient();
    const user = await clerk.users.getUser(clerkUserId);
    const existingMetadata =
      user.publicMetadata && typeof user.publicMetadata === 'object'
        ? user.publicMetadata
        : {};

    await clerk.users.updateUserMetadata(clerkUserId, {
      publicMetadata: {
        ...existingMetadata,
        isSuspended: suspended,
      },
    });

    if (suspended) {
      await clerk.users.banUser(clerkUserId);
      const sessions = await clerk.sessions.getSessionList({ userId: clerkUserId });

      await Promise.all(
        sessions.data.map((session) => clerk.sessions.revokeSession(session.id)),
      );
    } else {
      await clerk.users.unbanUser(clerkUserId);
    }
  }
}
