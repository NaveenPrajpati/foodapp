import React, {useState} from 'react';
import {Linking, TextInput, TouchableOpacity, View} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import AppText from '../components/AppText';
import Card from '../components/Card';
import Container from '../components/Container';
import ButtonMy from '../components/elements/ButtonMy';
import {useConfig} from '../hooks/useConfig';
import {useTickets} from '../hooks/useTickets';
import {StackParams} from '../navigation';
import {useAppDispatch, useAppSelector} from '../redux/store';
import {addTicket} from '../services/operations/helpOperations';
import {commonQuestions, ticketStatusLabel} from '../utils/constants';
import {callPhone, formatDate} from '../utils/utilityFunctions';

type HelpProps = NativeStackScreenProps<StackParams, 'Help'>;

function AskSupport({navigation, route}: HelpProps) {
  const dispatch = useAppDispatch();
  const {tickets} = useTickets();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const order = useAppSelector(state =>
    state.orders.allOrders.find(it => it._id === route.params?.orderId),
  );

  const send = async () => {
    setSending(true);
    const result = await dispatch(
      addTicket({text: text.trim(), orderId: order?._id}),
    );
    setSending(false);
    if (addTicket.fulfilled.match(result)) {
      setText('');
      navigation.navigate('HelpRequest', {ticketId: result.payload.ticket._id});
    }
  };

  return (
    <View className="mt-4">
      <AppText className="text-lg font-semibold">Ask us</AppText>
      {order && (
        <AppText>
          About order #{order.orderNumber} from {order.kitchen?.kitchenname}
        </AppText>
      )}
      <TextInput
        placeholder="What can we help you with?"
        placeholderTextColor="gray"
        maxLength={1000}
        multiline
        value={text}
        onChangeText={setText}
        className="my-2 min-h-[80px] rounded-xl bg-slate-100 p-3 text-black dark:bg-neutral-700 dark:text-white"
      />
      <ButtonMy
        textButton="Send"
        loading={sending}
        disabled={!text.trim()}
        onPress={send}
      />
      {!!tickets?.length && (
        <AppText className="mt-4 text-lg font-semibold">Your questions</AppText>
      )}
      {tickets?.map(({_id, messages, status, updatedAt}) => (
        <Card key={_id} className="m-1">
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => navigation.navigate('HelpRequest', {ticketId: _id})}>
            <AppText className="font-semibold" numberOfLines={1}>
              {messages[0].text}
            </AppText>
            <AppText>
              {ticketStatusLabel[status]} · {formatDate(updatedAt)}
            </AppText>
          </TouchableOpacity>
        </Card>
      ))}
    </View>
  );
}

export default function Help(props: HelpProps) {
  const {isLogin} = useAppSelector(state => state.userReducer);
  const support = useConfig()?.support;
  const [open, setOpen] = useState('');
  const {phone, email} = support ?? {};

  return (
    <Container>
      <AppText className="text-lg font-semibold">Common questions</AppText>
      {commonQuestions.map(({question, answer}) => (
        <Card key={question} className="m-1">
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{expanded: open === question}}
            onPress={() => setOpen(open === question ? '' : question)}>
            <AppText className="font-semibold">{question}</AppText>
          </TouchableOpacity>
          {open === question && <AppText className="mt-1">{answer}</AppText>}
        </Card>
      ))}

      {isLogin ? (
        <AskSupport {...props} />
      ) : (
        <View className="mt-4">
          <AppText>Log in to ask us a question here in the app.</AppText>
          <ButtonMy
            textButton="Log in"
            onPress={() => props.navigation.navigate('Login')}
          />
        </View>
      )}
      {phone && (
        <ButtonMy
          textButton={`Call us on ${phone}`}
          onPress={() => callPhone(phone)}
        />
      )}
      {email && (
        <ButtonMy
          textButton={`Write to ${email}`}
          onPress={() => Linking.openURL(`mailto:${email}`).catch(() => {})}
        />
      )}
    </Container>
  );
}
