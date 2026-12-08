import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors, metrics, textStyles } from '../styles/theme';
import { useAccount } from '../contexts/AccountContext';

// Full-width pill button on the dark fill ("Log in", "Send link", "Create Account").
export default function AppButton({ title, onPress, isLoading = false, disabled = false, primary = false }) {
  const { colors: personal } = useAccount();
  const isDisabled = disabled || isLoading;
  const labelColor = primary ? personal.textOnLight : colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      style={({ pressed }) => [
        styles.button,
        primary && { backgroundColor: personal.accent },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator color={labelColor} />
      ) : (
        <Text style={[styles.label, { color: labelColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: metrics.buttonHeight,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: metrics.buttonRadius,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.fieldFill,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    ...textStyles.button,
    textAlign: 'center',
  },
});
