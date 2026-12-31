import React, {useState} from 'react';
import {Modal, View} from 'react-native';
import AppText from '../AppText';
import ButtonMy from '../elements/ButtonMy';
import InputTag from '../elements/InputTag';

type CancelModalProps = {
  note?: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export default function CancelModal({
  note,
  onClose,
  onConfirm,
}: CancelModalProps) {
  const [reason, setReason] = useState('');
  return (
    <Modal animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-center bg-black/50 p-5">
        <View className="rounded-2xl bg-white p-5 dark:bg-neutral-800">
          <AppText className="text-lg font-medium">Cancel this order?</AppText>
          {note && <AppText className="mt-1">{note}</AppText>}
          <InputTag
            iconName="sticky-note"
            placeholder="Reason (optional)"
            value={reason}
            onChangeText={setReason}
          />
          <View className="mt-3 flex-row justify-between">
            <ButtonMy textButton="Keep it" onPress={onClose} />
            <ButtonMy
              textButton="Cancel order"
              onPress={() => onConfirm(reason.trim())}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
