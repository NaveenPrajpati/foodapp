declare module 'react-native-razorpay' {
  type RazorpayOptions = {
    key: string;
    name: string;
    amount: number;
    currency: string;
    description?: string;
    prefill?: {name?: string; contact?: string; email?: string};
    theme?: {color?: string};
  };
  const RazorpayCheckout: {
    open(options: RazorpayOptions): Promise<{razorpay_payment_id: string}>;
  };
  export default RazorpayCheckout;
}
