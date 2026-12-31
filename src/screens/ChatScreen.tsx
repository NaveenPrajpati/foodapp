import React, {useEffect, useMemo} from 'react';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import Conversation from '../components/Conversation';
import {ACCOUNT_ROLE} from '../config';
import {StackParams} from '../navigation';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {fetchOrder, sendMessage} from '../services/operations/orderOperations';

const senderNames: Record<string, string> = {
  customer: 'Customer',
  kitchen: 'Kitchen',
  deliveryMan: 'Delivery agent',
  admin: 'Support',
};

type ChatScreenProps = NativeStackScreenProps<StackParams, 'ChatScreen'>;

export default function ChatScreen({route}: ChatScreenProps) {
  const {orderId} = route.params;
  const dispatch = useAppDispatch();
  const chats = useAppSelector(
    state => state.orders.allOrders.find(it => it._id === orderId)?.chats,
  );

  useEffect(() => {
    dispatch(fetchOrder(orderId));
  }, [dispatch, orderId]);

  const messages = useMemo(
    () =>
      chats?.map(chat => {
        const separator = chat.indexOf(':');
        const sender = chat.slice(0, separator);
        return {
          text: chat.slice(separator + 1),
          sender:
            sender === ACCOUNT_ROLE
              ? undefined
              : (senderNames[sender] ?? sender),
        };
      }),
    [chats],
  );

  return (
    <Conversation
      messages={messages}
      onSend={async message =>
        sendMessage.fulfilled.match(
          await dispatch(sendMessage({orderId, message})),
        )
      }
    />
  );
}
