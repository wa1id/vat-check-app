import { Alert, Platform } from 'react-native';

type ConfirmDestructiveOptions = {
  cancelLabel: string;
  confirmLabel: string;
  message: string;
  title: string;
};

/**
 * Asks the user to confirm an irreversible action.
 *
 * react-native-web does not implement `Alert`, so the web build falls back to
 * the native browser confirm dialog.
 */
export function confirmDestructiveAction({
  cancelLabel,
  confirmLabel,
  message,
  title,
}: ConfirmDestructiveOptions): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
