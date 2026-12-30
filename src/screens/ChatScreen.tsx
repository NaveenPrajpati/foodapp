import React, {useEffect, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ScrollViewInstance,
  Text,
  TextInput,
  View,
} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import ButtonMy from '../components/elements/ButtonMy';
import Message from '../components/Message';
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
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const list = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    dispatch(fetchOrder(orderId));
  }, [dispatch, orderId]);

  const send = async () => {
    const message = text.trim();
    if (!message) {
      return;
    }
    setSending(true);
    const result = await dispatch(sendMessage({orderId, message}));
    setSending(false);
    if (sendMessage.fulfilled.match(result)) {
      setText('');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
      className="flex-1 bg-white dark:bg-neutral-900">
      <ScrollView
        ref={list}
        className="flex-1 p-2"
        onContentSizeChange={() => list.current?.scrollToEnd()}>
        {chats?.length === 0 && <Message text="No messages yet" />}
        {chats?.map((chat, index) => {
          const separator = chat.indexOf(':');
          const sender = chat.slice(0, separator);
          const isMine = sender === ACCOUNT_ROLE;
          return (
            <View
              key={index}
              className={`mb-2 max-w-[80%] rounded-xl p-2 ${
                isMine ? 'self-end bg-green-600' : 'self-start bg-gray-200'
              }`}>
              {!isMine && (
                <Text className="text-xs text-gray-600">
                  {senderNames[sender] ?? sender}
                </Text>
              )}
              <Text className={isMine ? 'text-white' : 'text-black'}>
                {chat.slice(separator + 1)}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      <View className="flex-row items-center border-t border-gray-200 p-2">
        <TextInput
          className="mr-2 flex-1 rounded-xl bg-slate-100 p-3 text-black dark:bg-neutral-700 dark:text-white"
          placeholder="Type a message"
          placeholderTextColor="gray"
          maxLength={1000}
          value={text}
          onChangeText={setText}
        />
        <ButtonMy
          textButton="Send"
          loading={sending}
          disabled={!text.trim()}
          onPress={send}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
