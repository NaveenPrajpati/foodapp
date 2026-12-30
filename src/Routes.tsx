import React, {useEffect} from 'react';
import {StatusBar, View} from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {useColorScheme} from 'nativewind';
import SplashScreen from 'react-native-splash-screen';
import CustomDrawer from './components/CustomDrawer';
import VectorIcon, {IconSet} from './components/VectorIcon';
import {useRealtimeUpdates} from './hooks/useRealtimeUpdates';
import {DrawerParams, StackParams, TabParams} from './navigation';
import {navigationRef} from './navigationRef';
import {useAppSelector} from './redux/store';
import AddressList from './screens/AddressList';
import CartPage from './screens/CartPage';
import ChatScreen from './screens/ChatScreen';
import CheckoutPage from './screens/CheckoutPage';
import Dashboard from './screens/Dashboard';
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

const tabIcon =
  (iconName: string, iconPack?: IconSet) =>
  ({focused}: {focused: boolean}) =>
    (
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
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarShowLabel: false,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'black',
          height: 70,
          borderTopStartRadius: 30,
          borderTopEndRadius: 30,
        },
      }}>
      <Tab.Screen
        name="Dashboard"
        component={Dashboard}
        options={{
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
      theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <StatusBar backgroundColor="black" barStyle="light-content" />
      {/* Which screens exist depends on the login, so logging in or out moves
          to the right one without any navigation code. */}
      <Stack.Navigator>
        {isLogin ? (
          <>
            <Stack.Screen
              name="RootStack"
              component={RootStack}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="CartPage"
              component={CartPage}
              options={{title: 'Your cart'}}
            />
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
              name="MapPicker"
              component={MapPicker}
              options={{title: 'Choose a location'}}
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
          </>
        ) : (
          <>
            {!hasSeenOnboarding && (
              <Stack.Screen
                name="Onboarding"
                component={MyPager}
                options={{headerShown: false}}
              />
            )}
            <Stack.Screen
              name="Login"
              component={Login}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="Signup"
              component={Signup}
              options={{headerShown: false}}
            />
            <Stack.Screen
              name="ForgetPassword"
              component={ForgetPassword}
              options={{headerShown: false}}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
