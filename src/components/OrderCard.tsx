import React, {useState} from 'react';
import {Image, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import StarRating from 'react-native-star-rating-widget';
import {useAppDispatch} from '../redux/store';
import {usePayOrder} from '../hooks/usePayOrder';
import {updateOrder} from '../services/operations/orderOperations';
import {
  cancellableStatuses,
  finishedStatuses,
  orderStatusLabel,
  refundText,
  trackableStatuses,
} from '../utils/constants';
import {Order} from '../utils/types';
import {formatDate, formatTime} from '../utils/utilityFunctions';
import AppText from './AppText';
import Card from './Card';
import DeliveryCode from './DeliveryCode';
import ButtonMy from './elements/ButtonMy';
import InputTag from './elements/InputTag';
import VectorIcon from './VectorIcon';

type OrderCardProps = {
  order: Order;
  onCancel: () => void;
  onReorder: () => void;
};

const statusColor = (status: Order['status']) => {
  if (status === 'delivered') {
    return 'text-green-600';
  }
  return status === 'cancelled' || status === 'rejected'
    ? 'text-red-500'
    : 'text-yellow-600';
};

const expectedText = (time: string) =>
  Date.parse(time) > Date.now()
    ? `Expected around ${formatTime(time)}`
    : 'This is taking longer than expected';

const RatingRow = ({
  label,
  rating,
  onChange,
}: {
  label: string;
  rating: number;
  onChange: (rating: number) => void;
}) => (
  <View className="mt-1 flex-row items-center justify-between">
    <AppText className="flex-1 font-semibold">{label}</AppText>
    <StarRating rating={rating} onChange={onChange} starSize={26} />
  </View>
);

type RatingFormProps = {orderId: string; agentName?: string};

const RatingForm = ({orderId, agentName}: RatingFormProps) => {
  const [rating, setRating] = useState(0);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [review, setReview] = useState('');
  const dispatch = useAppDispatch();
  return (
    <View>
      <RatingRow label="Food" rating={rating} onChange={setRating} />
      {agentName && (
        <RatingRow
          label={`Delivery by ${agentName}`}
          rating={deliveryRating}
          onChange={setDeliveryRating}
        />
      )}
      <InputTag
        iconName="pencil"
        placeholder="Write a review of the food"
        value={review}
        onChangeText={setReview}
      />
      <ButtonMy
        textButton="Submit"
        disabled={rating === 0}
        onPress={() =>
          dispatch(
            updateOrder({
              id: orderId,
              data: {
                rating,
                review,
                deliveryRating: deliveryRating || undefined,
              },
            }),
          )
        }
      />
    </View>
  );
};

const Action = ({
  icon,
  label,
  onPress,
}: {
  icon: string;
  label: string;
  onPress: () => void;
}) => (
  <TouchableOpacity
    accessibilityRole="button"
    className="ml-4 flex-row items-center py-2"
    onPress={onPress}>
    <VectorIcon iconName={icon} size={16} color="#2563eb" />
    <Text className="ml-1 font-semibold text-blue-600">{label}</Text>
  </TouchableOpacity>
);

export default function OrderCard({
  order,
  onCancel,
  onReorder,
}: OrderCardProps) {
  const [expanded, setExpanded] = useState(false);
  const navigation = useNavigation();
  const payOrder = usePayOrder();
  const finished = finishedStatuses.includes(order.status);
  const isUnpaid = order.status === 'awaiting payment';

  return (
    <Card className="mx-2 mt-2">
      <TouchableOpacity
        accessibilityLabel="Order details"
        onPress={() => setExpanded(value => !value)}>
        <View className="flex-row justify-between">
          <AppText className="flex-1 text-lg font-semibold">
            {order.kitchen?.kitchenname ?? 'Kitchen'}
          </AppText>
          <AppText>{formatDate(order.orderDate)}</AppText>
        </View>
        <Text className={`font-semibold ${statusColor(order.status)}`}>
          {orderStatusLabel[order.status]}
        </Text>
        {order.expectedAt && !order.scheduledFor && (
          <AppText>{expectedText(order.expectedAt)}</AppText>
        )}
        {order.scheduledFor && (
          <AppText className="font-semibold">
            For {formatDate(order.scheduledFor)}
          </AppText>
        )}
        {order.refund && <AppText>{refundText(order.refund)}</AppText>}
        <View className="flex-row items-center justify-between">
          <AppText>
            #{order.orderNumber} · {order.dishes.length} items · ₹
            {order.totalPrice}
            {order.rating > 0 && `  ★ ${order.rating}/5`}
          </AppText>
          <VectorIcon
            iconName={expanded ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
            iconPack="MaterialIcons"
            size={26}
            color="gray"
          />
        </View>
      </TouchableOpacity>
      <DeliveryCode order={order} />

      {expanded && (
        <View className="border-t border-gray-200 pt-2">
          {order.dishes.map((item, index) => {
            const option = item.dishId?.availableOptions[item.option];
            return (
              <View key={index} className="mb-2 flex-row items-center">
                <Image
                  source={{uri: item.dishId?.imagePath}}
                  className="h-12 w-12 rounded-lg bg-gray-200"
                />
                <View className="ml-2 flex-1">
                  <AppText className="font-semibold">
                    {item.name ?? item.dishId?.name ?? 'Removed dish'}
                  </AppText>
                  <AppText>
                    {item.optionName ?? option?.name} ₹
                    {item.price ?? option?.price} x {item.quantity}
                  </AppText>
                  {!!item.extras?.length && (
                    <AppText>
                      With {item.extras.map(({name}) => name).join(', ')}
                    </AppText>
                  )}
                </View>
              </View>
            );
          })}
          <AppText>
            {order.homeDelivery === false
              ? 'Pick up at the kitchen'
              : `Deliver to: ${order.deliveryAddress?.address ?? ''}`}
          </AppText>
          {!!order.tip && <AppText>Tip: ₹{order.tip}</AppText>}
          {!!order.discount && (
            <AppText>
              Coupon {order.couponCode}: ₹{order.discount} off
            </AppText>
          )}
          {order.cancelDetail?.reason && (
            <AppText>Reason: {order.cancelDetail.reason}</AppText>
          )}
        </View>
      )}

      {order.status === 'delivered' && !order.rating && (
        <RatingForm
          orderId={order._id}
          agentName={order.deliveryDetails?.deliveryMan?.name}
        />
      )}

      <View className="flex-row flex-wrap justify-end">
        <Action
          icon="question-circle"
          label="Help"
          onPress={() => navigation.navigate('Help', {orderId: order._id})}
        />
        {finished && (
          <Action icon="repeat" label="Order again" onPress={onReorder} />
        )}
        {isUnpaid && (
          <Action
            icon="credit-card"
            label="Pay now"
            onPress={() => payOrder(order._id)}
          />
        )}
        {!finished && !isUnpaid && (
          <Action
            icon="comments"
            label="Chat"
            onPress={() =>
              navigation.navigate('ChatScreen', {orderId: order._id})
            }
          />
        )}
        {trackableStatuses.includes(order.status) && (
          <Action
            icon="location-arrow"
            label="Track"
            onPress={() =>
              navigation.navigate('TrackOrder', {orderId: order._id})
            }
          />
        )}
        {cancellableStatuses.includes(order.status) && (
          <Action icon="close" label="Cancel" onPress={onCancel} />
        )}
      </View>
    </Card>
  );
}
