export type KitchenStaffMetadata = {

  role?: string;

  kitchenId?: string;

  kitchenName?: string;

};



type ClerkUserLike = {

  publicMetadata?: Record<string, unknown>;

} | null;



export function isDashboardDevMode(): boolean {

  return process.env.NEXT_PUBLIC_KITCHEN_DASHBOARD_DEV_MODE === 'true';

}



export function getKitchenMetadata(user: ClerkUserLike): KitchenStaffMetadata {

  const metadata = user?.publicMetadata as KitchenStaffMetadata | undefined;

  return metadata ?? {};

}



export function isKitchenStaff(user: ClerkUserLike): boolean {

  if (!user) {

    return false;

  }



  if (isDashboardDevMode()) {

    return true;

  }



  const { role } = getKitchenMetadata(user);

  return role === 'kitchen_owner' || role === 'kitchen_staff';

}



export function getKitchenId(user: ClerkUserLike): string | null {

  const { kitchenId } = getKitchenMetadata(user);

  if (kitchenId) {

    return kitchenId;

  }



  return isDashboardDevMode() ? '1' : null;

}



export function getKitchenName(user: ClerkUserLike): string {

  const { kitchenName } = getKitchenMetadata(user);

  if (kitchenName) {

    return kitchenName;

  }



  return isDashboardDevMode() ? 'ROZ & NAZ (Dev)' : 'Your Kitchen';

}

