export type Coordinates = [longitude: number, latitude: number];

export interface Address {
  _id: string;
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  location?: {coordinates?: number[]};
}

export interface Customer {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  address: Address[];
  favourites?: string[]; // ids of kitchens
}

export interface DishOption {
  name: string;
  price: number;
}

export interface Dish {
  _id: string;
  name: string;
  description?: string;
  tags: string[];
  category: string;
  price?: number; // only on dishes from before sizes existed
  discount?: number;
  imagePath: string;
  isVeg?: boolean;
  makingTime?: number | null;
  kitchen: string;
  ratings?: {average?: number; totalReviews?: number};
  availableOptions: DishOption[];
  extras?: DishOption[]; // what can be added, such as extra cheese
}

export interface Kitchen {
  _id: string;
  kitchenname: string;
  kitchenImg?: string;
  status: 'open' | 'close';
  openingTime?: string;
  closingTime?: string;
  takesLaterOrders?: boolean; // customers can choose a time, also when closed
  menuItems: Dish[];
  // Only when the server was told where the customer is.
  distanceKm?: number;
  deliveryFee?: number;
  estimateMinutes?: number;
  ratings?: {average?: number; totalReviews?: number};
}

export interface Review {
  _id: string;
  rating: number;
  review?: string;
  date?: string;
  name: string;
  dishes: string[];
}

export interface CartItem {
  product: Dish;
  quantity: number;
  option: number;
  extras?: string[]; // names
}

export type OrderStatus =
  | 'awaiting payment'
  | 'pending'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'picking up'
  | 'shipped'
  | 'On my way'
  | 'delivered'
  | 'cancelled'
  | 'rejected';

export type PaymentMethod = 'cod' | 'cop' | 'paid';

/** What the payment screen needs. Only sent while an order is not paid. */
export interface PaymentDetails {
  key: string;
  orderId: string;
  amount: number; // in paise
  currency: string;
}

export interface Refund {
  status:
    'pending' | 'processing' | 'processed' | 'failed' | 'manual' | 'declined';
  amount: number;
  note?: string;
}

export interface OrderedDish {
  // null once the kitchen has deleted the dish
  dishId: Pick<Dish, '_id' | 'name' | 'imagePath' | 'availableOptions'> | null;
  option: number;
  quantity: number;
  // Missing on orders placed before the server saved them.
  name?: string;
  optionName?: string;
  price?: number; // with the extras
  extras?: DishOption[];
}

export interface Order {
  _id: string;
  orderNumber: number;
  status: OrderStatus;
  orderDate: string;
  scheduledFor?: string; // without it, as soon as possible
  itemsPrice?: number;
  deliveryFee?: number;
  tip?: number;
  expectedAt?: string; // missing once it is finished
  discount?: number;
  couponCode?: string;
  totalPrice: number;
  paymentMethod: PaymentMethod;
  paymentStatus?: 'pending' | 'unverified' | 'verified';
  refund?: Refund;
  homeDelivery?: boolean;
  deliveryCode?: string; // missing when the customer collects the food
  dishes: OrderedDish[];
  kitchen: {
    _id: string;
    kitchenname: string;
    phone?: string;
    address?: Partial<Address>;
  } | null;
  deliveryAddress?: Partial<Address>;
  deliveryDetails?: {
    deliveryMan?: {
      _id: string;
      name: string;
      phone?: string;
      currentLocation?: {coordinates?: number[]};
    };
  };
  cancelDetail?: {cancelledBy?: string; reason?: string};
  chats: string[];
  rating: number;
  review?: string;
}

export interface Coupon {
  code: string;
  type: 'percent' | 'amount';
  value: number;
  maxDiscount?: number;
  minOrder?: number;
}

export interface Quote {
  itemsPrice: number;
  deliveryFee: number;
  tip?: number;
  estimateMinutes?: number;
  discount?: number;
  couponCode?: string;
  couponError?: string; // why the coupon was not used
  totalPrice: number;
}

/** Settings of the server that the app shows. */
export interface AppConfig {
  support: {phone?: string; email?: string};
  referral?: {reward: number; minOrder: number}; // missing when it is off
  onlinePayment?: boolean;
}

export interface Referral {
  code: string;
  friends: number;
  rewards: number;
  reward?: number;
  minOrder?: number;
}

/** A question to the support team. */
export interface Ticket {
  _id: string;
  status: 'waiting' | 'answered' | 'closed';
  order?: {_id: string; orderNumber: number} | null;
  messages: {text: string; fromSupport: boolean; at: string}[];
  updatedAt: string;
}

/** A point chosen on the map, with whatever address the map service knows. */
export interface Place {
  latitude: number;
  longitude: number;
  display_name?: string;
  address?: {
    city?: string;
    town?: string;
    state?: string;
    postcode?: string;
  };
}

/** Says what a notification is about. The server sends the same fields. */
export type NotificationData = {
  event?: string;
  orderId?: string;
  ticketId?: string;
  status?: string;
};
