import ActiveDeliveryScreen from '@/screens/Delivery/ActiveDeliveryScreen';
import SignInScreen from '@/screens/Auth/SignInScreen';
import SignUpScreen from '@/screens/Auth/SignUpScreen';
import MapScreen from '@/screens/Home/MapScreen';
import { buildDriverProfileFromClerk } from '@/lib/driverProfile';
import type { AuthStackParamList, MainStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { useAuth, useUser } from '@clerk/clerk-expo';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainStack = createNativeStackNavigator<MainStackParamList>();

type MapProps = NativeStackScreenProps<MainStackParamList, 'Map'>;
type ActiveDeliveryProps = NativeStackScreenProps<MainStackParamList, 'ActiveDelivery'>;

function MapRoute(_props: MapProps) {
  const { user } = useUser();
  const driver = buildDriverProfileFromClerk(user);

  if (!driver) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <MapScreen driver={driver} />
  );
}

function ActiveDeliveryRoute({ navigation, route }: ActiveDeliveryProps) {
  const { user } = useUser();
  const driver = buildDriverProfileFromClerk(user);

  if (!driver) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <ActiveDeliveryScreen
      driver={driver}
      job={route.params.job}
      onComplete={() => {
        navigation.replace('Map');
      }}
    />
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      initialRouteName="SignIn"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <AuthStack.Screen name="SignIn" component={SignInScreen} />
      <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    </AuthStack.Navigator>
  );
}

function MainNavigator() {
  return (
    <MainStack.Navigator
      initialRouteName="Map"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <MainStack.Screen name="Map" component={MapRoute} />
      <MainStack.Screen name="ActiveDelivery" component={ActiveDeliveryRoute} />
    </MainStack.Navigator>
  );
}

/**
 * Switches Auth vs Main stacks from Clerk session state.
 */
export function RootNavigator() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isSignedIn ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});
