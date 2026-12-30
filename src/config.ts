// Development builds use a server running on this computer. For an Android
// phone or emulator, forward the port once: adb reverse tcp:4000 tcp:4000
const DEV_SERVER = 'http://localhost:4000';
const PROD_SERVER = 'https://foodappserver-1t4a.onrender.com';

export const SERVER_URL = __DEV__ ? DEV_SERVER : PROD_SERVER;
export const API_URL = `${SERVER_URL}/api`;

// Razorpay key ids are public. Replace it with the live key to take real money.
export const RAZORPAY_KEY = 'rzp_test_yn1EU6TpuP92CZ';

export const ACCOUNT_ROLE = 'customer';
