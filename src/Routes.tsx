import React, {useEffect} from 'react';
import {StatusBar, View} from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {useColorScheme} from 'nativewind';
import SplashScreen from 'react-native-splash-screen';
import CartButton from './components/CartButton';
import CustomDrawer from './components/CustomDrawer';
import VectorIcon, {IconSet} from './components/VectorIcon';
import {useRealtimeUpdates} from './hooks/useRealtimeUpdates';
import {DrawerParams, StackParams, TabParams} from './navigation';
import {navigationRef} from './navigationRef';
import {openWaiting, useNotificationTaps} from './notificationTaps';
import {useAppSelector} from './redux/store';
import AddressList from './screens/AddressList';
import CartPage from './screens/CartPage';
import ChatScreen from './screens/ChatScreen';
import CheckoutPage from './screens/CheckoutPage';
import Dashboard from './screens/Dashboard';
import Help from './screens/Help';
import HelpRequest from './screens/HelpRequest';
import Invite from './screens/Invite';
import KitchenPage from './screens/KitchenPage';
import MapPicker from './screens/MapPicker';
import MyOrders from './screens/MyOrders';
import Profile from './screens/Profile';
import TrackOrder from './screens/TrackOrder';
import ForgetPassword from './screens/login/ForgetPassword';
import Login from './screens/login/Login';
import MyPager from './screens/onBoarding/MyPager';
import Signup from './screens/register/Signup';

const Tab = createBottomTabNavigator<TabParams>();
const Drawer = createDrawerNavigator<DrawerParams>();
const Stack = createNativeStackNavigator<StackParams>();

// The status bar is drawn over the header, so its icons need this color.
const headerColors = {
  headerStyle: {backgroundColor: 'black'},
  headerTintColor: 'white',
};

// For screens that take care of the bottom of the phone themselves.
const fullScreen = {headerShown: false, contentStyle: {}};

const tabIcon =
  (iconName: string, iconPack?: IconSet) =>
  ({focused}: {focused: boolean}) => (
    <View
      className={`h-12 w-12 items-center justify-center rounded-full ${
        focused ? 'bg-green-400' : ''
      }`}>
      <VectorIcon
        iconName={iconName}
        iconPack={iconPack}
        size={20}
        color={focused ? 'white' : 'gray'}
      />
    </View>
  );

function TabNavigator() {
  const {top, bottom} = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        ...headerColors,
        tabBarShowLabel: false,
        tabBarIconStyle: {width: 48, height: 48},
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'black',
          height: 70 + bottom,
          borderTopStartRadius: 30,
          borderTopEndRadius: 30,
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
          sceneStyle: {paddingTop: top, backgroundColor: 'black'},
          tabBarAccessibilityLabel: 'Food',
          tabBarIcon: tabIcon('food-bank', 'MaterialIcons'),
        }}
      />
      <Tab.Screen
        name="MyOrders"
        component={MyOrders}
        options={{
          headerShown: true,
          title: 'My orders',
          tabBarAccessibilityLabel: 'My orders',
          tabBarIcon: tabIcon('list'),
        }}
      />
    </Tab.Navigator>
  );
}

function RootStack() {
  useRealtimeUpdates();
  return (
    <Drawer.Navigator
      screenOptions={{headerShown: false}}
      drawerContent={CustomDrawer}>
      <Drawer.Screen name="Home" component={TabNavigator} />
    </Drawer.Navigator>
  );
}

export default function Routes() {
  useNotificationTaps();
  const {bottom} = useSafeAreaInsets();
  const {isLogin, isDarkMode, hasSeenOnboarding} = useAppSelector(
    state => state.userReducer,
  );
  const {setColorScheme} = useColorScheme();

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  useEffect(() => {
    setColorScheme(isDarkMode ? 'dark' : 'light');
  }, [isDarkMode, setColorScheme]);

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={openWaiting}
      theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <StatusBar barStyle="light-content" />
      {/* Some screens only exist with or without a login. Logging in or out
          closes them, which shows the screen that was open before. */}
      <Stack.Navigator
        screenOptions={{
          ...headerColors,
          contentStyle: {paddingBottom: bottom},
        }}>
        {!isLogin && !hasSeenOnboarding && (
          <Stack.Screen
            name="Onboarding"
            component={MyPager}
            options={fullScreen}
          />
        )}
        <Stack.Screen
          name="RootStack"
          component={RootStack}
          options={fullScreen}
        />
        <Stack.Screen
          name="KitchenPage"
          component={KitchenPage}
          options={{title: 'Kitchen', headerRight: CartButton}}
        />
        <Stack.Screen
          name="CartPage"
          component={CartPage}
          options={{title: 'Your cart'}}
        />
        <Stack.Screen
          name="MapPicker"
          component={MapPicker}
          options={{title: 'Choose a location'}}
        />
        <Stack.Screen name="Help" component={Help} options={{title: 'Help'}} />
        {isLogin ? (
          <>
            <Stack.Screen
              name="CheckoutPage"
              component={CheckoutPage}
              options={{title: 'Checkout'}}
            />
            <Stack.Screen
              name="AddressList"
              component={AddressList}
              options={{title: 'My addresses'}}
            />
            <Stack.Screen
              name="TrackOrder"
              component={TrackOrder}
              options={{title: 'Track your order'}}
            />
            <Stack.Screen
              name="ChatScreen"
              component={ChatScreen}
              options={{title: 'Chat'}}
            />
            <Stack.Screen
              name="Profile"
              component={Profile}
              options={{title: 'My profile'}}
            />
            <Stack.Screen
              name="Invite"
              component={Invite}
              options={{title: 'Invite friends'}}
            />
            <Stack.Screen
              name="HelpRequest"
              component={HelpRequest}
              options={{title: 'Your question'}}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} options={fullScreen} />
            <Stack.Screen
              name="Signup"
              component={Signup}
              options={fullScreen}
            />
            <Stack.Screen
              name="ForgetPassword"
              component={ForgetPassword}
              options={fullScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
