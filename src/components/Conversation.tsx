import React, {useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ScrollViewInstance,
  Text,
  TextInput,
  View,
} from 'react-native';
import ButtonMy from './elements/ButtonMy';
import Message from './Message';

export type ConversationMessage = {
  text: string;
  sender?: string; // missing on the customer's own messages
};

type ConversationProps = {
  messages?: ConversationMessage[];
  onSend: (text: string) => Promise<boolean>; // whether it was sent
};

export default function Conversation({messages, onSend}: ConversationProps) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const list = useRef<ScrollViewInstance>(null);

  const send = async () => {
    const message = text.trim();
    if (!message) {
      return;
    }
    setSending(true);
    const isSent = await onSend(message);
    setSending(false);
    if (isSent) {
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
        {messages?.length === 0 && <Message text="No messages yet" />}
        {messages?.map(({sender, text: content}, index) => (
          <View
            key={index}
            className={`mb-2 max-w-[80%] rounded-xl p-2 ${
              sender ? 'self-start bg-gray-200' : 'self-end bg-green-600'
            }`}>
            {sender && <Text className="text-xs text-gray-600">{sender}</Text>}
            <Text className={sender ? 'text-black' : 'text-white'}>
              {content}
            </Text>
          </View>
        ))}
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
