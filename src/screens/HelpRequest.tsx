import React from 'react';
import {View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppText from '../components/AppText';
import Conversation from '../components/Conversation';
import Message from '../components/Message';
import {useTickets} from '../hooks/useTickets';
import {StackParams} from '../navigation';
import {useAppDispatch} from '../redux/store';
import {writeToSupport} from '../services/operations/helpOperations';

type HelpRequestProps = NativeStackScreenProps<StackParams, 'HelpRequest'>;

/** One question to the support team, with the answers. */
export default function HelpRequest({route}: HelpRequestProps) {
  const {ticketId} = route.params;
  const dispatch = useAppDispatch();
  const {tickets, error, load} = useTickets();
  const ticket = tickets?.find(it => it._id === ticketId);

  if (!ticket) {
    return (
      <Message
        loading={!tickets && !error}
        text={error ?? (tickets && 'This question no longer exists')}
        action={error && 'Try again'}
        onAction={load}
      />
    );
  }
  return (
    <View className="flex-1">
      {ticket.order && (
        <AppText className="p-2 font-semibold">
          About order #{ticket.order.orderNumber}
        </AppText>
      )}
      <Conversation
        messages={ticket.messages.map(({text, fromSupport}) => ({
          text,
          sender: fromSupport ? 'Support' : undefined,
        }))}
        onSend={async text => {
          const result = await dispatch(writeToSupport({ticketId, text}));
          load();
          return writeToSupport.fulfilled.match(result);
        }}
      />
    </View>
  );
}
