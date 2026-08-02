# KitchNazo Driver App

Dedicated Expo (React Native) client for delivery partners.

## Modules

| Module | Path |
|--------|------|
| Auth & Sign-Up | `src/screens/Auth/SignUpScreen.tsx` |
| Live kitchen map | `src/screens/Home/MapScreen.tsx` |
| Order socket / offers | `src/services/orderSocket.ts` |
| Active delivery | `src/screens/Delivery/ActiveDeliveryScreen.tsx` |

## Mock mode

`EXPO_PUBLIC_DRIVER_USE_MOCKS` defaults to **on** (`USE_MOCK_SERVICES = true` unless set to `"false"`).

Mocks cover:

- Driver sign-up (`services/auth.ts`)
- Kitchen markers (`services/kitchens.ts`)
- Accept / pickup / deliver (`services/orders.ts`)
- Ready-for-pickup events (`services/orderSocket.ts` — first offer ~4.5s after map connect)

## Brand

Accent `#E85D04`, slate text `#1A1A1A`, soft surface `#FFF9F5`.

## Next (not run yet)

Install deps and start when ready for a build review cycle:

```bash
cd apps/driver
npm install
npx expo start
```
