import * as React from 'react';
import {
  StyleSheet,
  type ColorValue,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import DecimalInputViewNativeComponent, {
  Commands,
} from './DecimalInputViewNativeComponent';
import NativeDecimalInput from './NativeDecimalInput';
import { normalizeDigits } from './logic';

export interface DecimalInputFormat {
  /** Number of fraction digits. Defaults to 2. */
  precision?: number;
  /** Text prepended to the formatted value, e.g. "$ ". */
  prefix?: string;
  /** Text appended to the formatted value, e.g. " €". */
  suffix?: string;
  /** Separator between the integer and fraction parts. Defaults to ".". */
  decimalSeparator?: string;
  /** Thousands separator. Defaults to ",". Pass "" to disable grouping. */
  groupSeparator?: string;
}

export interface DecimalInputValue {
  /** Raw digits as typed, e.g. "123". */
  digits: string;
  /** Numeric amount, e.g. 1.23. */
  value: number;
}

export interface DecimalInputRef {
  focus: () => void;
  blur: () => void;
  clear: () => void;
  isFocused: () => boolean;
  /** Types text through the native input pipeline. For E2E tests. */
  simulateType: (text: string) => void;
  /** Deletes one character backward. For E2E tests. */
  simulateDeleteBackward: () => void;
}

type KeyboardAppearance = 'default' | 'light' | 'dark';
type ClearButtonMode = 'never' | 'while-editing' | 'unless-editing' | 'always';
type ReturnKeyType =
  | 'done'
  | 'go'
  | 'next'
  | 'none'
  | 'previous'
  | 'search'
  | 'send'
  | 'default'
  | 'google'
  | 'join'
  | 'route'
  | 'yahoo'
  | 'emergency-call';

export interface DecimalInputProps {
  /** How the raw digits should be rendered as they are typed. */
  format?: DecimalInputFormat;
  /** Initial raw digits, e.g. "123" renders as "1.23" with the default format. */
  defaultDigits?: string;
  /** Controlled raw digits. When set, the parent drives the value. */
  digits?: string;
  /** Called with the raw digits and numeric amount on every user edit. */
  onChangeValue?: (next: DecimalInputValue) => void;

  editable?: boolean;
  readOnly?: boolean;
  /** Maximum number of raw digits. */
  maxLength?: number;

  style?: StyleProp<TextStyle>;
  placeholder?: string;
  placeholderTextColor?: ColorValue;
  fontSize?: number;
  fontWeight?: string;
  fontFamily?: string;
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'auto' | 'left' | 'right' | 'center' | 'justify';
  color?: ColorValue;
  /** iOS: caret/selection tint. */
  selectionColor?: ColorValue;
  /** Android: caret color. */
  cursorColor?: ColorValue;
  allowFontScaling?: boolean;
  maxFontSizeMultiplier?: number;

  autoFocus?: boolean;
  /** iOS only. */
  keyboardAppearance?: KeyboardAppearance;
  /** iOS only. */
  clearButtonMode?: ClearButtonMode;
  /** iOS only. */
  clearTextOnFocus?: boolean;
  /** Android only; the iOS number pad has no return key. */
  returnKeyType?: ReturnKeyType;
  /** Android only. */
  returnKeyLabel?: string;
  /** Android only. */
  blurOnSubmit?: boolean;
  enablesReturnKeyAutomatically?: boolean;
  /** iOS only: nativeID of an InputAccessoryView. */
  inputAccessoryViewID?: string;

  onFocus?: () => void;
  onBlur?: () => void;
  onSubmitEditing?: (next: DecimalInputValue) => void;
  onEndEditing?: (next: DecimalInputValue) => void;
  onKeyPress?: (key: string) => void;

  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}

const DEFAULT_FORMAT: Required<DecimalInputFormat> = {
  precision: 2,
  prefix: '',
  suffix: '',
  decimalSeparator: '.',
  groupSeparator: ',',
};

/**
 * Formats a raw digit string natively. Exported for cases where the
 * formatted text is needed outside of the component.
 */
export function formatDigits(
  digits: string,
  format: DecimalInputFormat = {}
): string {
  const f = { ...DEFAULT_FORMAT, ...format };
  return NativeDecimalInput.format(
    normalizeDigits(digits),
    f.precision,
    f.decimalSeparator,
    f.groupSeparator,
    f.prefix,
    f.suffix
  );
}

// Text style keys are forwarded to the native text field as props so that
// `style` works like it does on the core TextInput.
const TEXT_STYLE_KEYS = [
  'fontSize',
  'fontWeight',
  'fontFamily',
  'fontStyle',
  'color',
  'textAlign',
] as const;

// Border style keys are consumed by Yoga on Android and never reach custom
// Fabric components, so forward them as explicit props (all platforms; the
// values are identical to what Yoga computes).
const BORDER_STYLE_KEYS = [
  'borderWidth',
  'borderColor',
  'borderRadius',
] as const;

type NativeComponentRef = React.ElementRef<
  typeof DecimalInputViewNativeComponent
>;

/**
 * A numeric-pad input for entering decimal amounts without typing the
 * decimal separator: typing 1, 2, 3 renders 0.01, 0.12, 1.23.
 *
 * Digit tracking and formatting happen natively inside the platform text
 * field, so the displayed text never shows an unformatted intermediate
 * state (no flicker).
 */
export const DecimalInput = React.forwardRef<
  DecimalInputRef,
  DecimalInputProps
>(function DecimalInputImpl(
  {
    format,
    defaultDigits,
    digits,
    onChangeValue,
    onSubmitEditing,
    onEndEditing,
    onKeyPress,
    style,
    ...rest
  },
  forwardedRef
) {
  const nativeRef = React.useRef<NativeComponentRef>(null);
  const focusedRef = React.useRef(false);

  React.useImperativeHandle(
    forwardedRef,
    () => ({
      focus: () => {
        if (nativeRef.current) Commands.focus(nativeRef.current);
      },
      blur: () => {
        if (nativeRef.current) Commands.blur(nativeRef.current);
      },
      clear: () => {
        if (nativeRef.current) Commands.clear(nativeRef.current);
      },
      isFocused: () => focusedRef.current,
      simulateType: (text: string) => {
        if (nativeRef.current) Commands.simulateType(nativeRef.current, text);
      },
      simulateDeleteBackward: () => {
        if (nativeRef.current)
          Commands.simulateDeleteBackward(nativeRef.current);
      },
    }),
    []
  );

  const handleChangeValue = React.useCallback(
    (event: { nativeEvent: DecimalInputValue }) => {
      onChangeValue?.(event.nativeEvent);
    },
    [onChangeValue]
  );

  const handleSubmitEditing = React.useCallback(
    (event: { nativeEvent: DecimalInputValue }) => {
      onSubmitEditing?.(event.nativeEvent);
    },
    [onSubmitEditing]
  );

  const handleEndEditing = React.useCallback(
    (event: { nativeEvent: DecimalInputValue }) => {
      onEndEditing?.(event.nativeEvent);
    },
    [onEndEditing]
  );

  const handleKeyPress = React.useCallback(
    (event: { nativeEvent: { key: string } }) => {
      onKeyPress?.(event.nativeEvent.key);
    },
    [onKeyPress]
  );

  const flatStyle = (StyleSheet.flatten(style) ?? {}) as TextStyle & ViewStyle;
  const textStyle: Record<string, unknown> = {};
  const borderStyle: Record<string, unknown> = {};
  const viewStyle: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flatStyle)) {
    if ((TEXT_STYLE_KEYS as readonly string[]).includes(key)) {
      textStyle[key] = value;
    } else if ((BORDER_STYLE_KEYS as readonly string[]).includes(key)) {
      borderStyle[key] = value;
      viewStyle[key] = value;
    } else {
      viewStyle[key] = value;
    }
  }

  const fontSize = rest.fontSize ?? (textStyle.fontSize as number | undefined);
  // Fabric leaf views have no intrinsic text measurement, so without an
  // explicit height the view collapses. Provide a sensible default that
  // any height/minHeight in `style` still overrides.
  const defaultHeight = Math.max(32, Math.ceil((fontSize ?? 17) * 1.9));

  return (
    <DecimalInputViewNativeComponent
      ref={nativeRef}
      {...rest}
      style={[{ height: defaultHeight }, viewStyle]}
      precision={format?.precision ?? DEFAULT_FORMAT.precision}
      decimalSeparator={
        format?.decimalSeparator ?? DEFAULT_FORMAT.decimalSeparator
      }
      groupSeparator={format?.groupSeparator ?? DEFAULT_FORMAT.groupSeparator}
      prefix={format?.prefix ?? DEFAULT_FORMAT.prefix}
      suffix={format?.suffix ?? DEFAULT_FORMAT.suffix}
      defaultDigits={defaultDigits ?? ''}
      digits={digits}
      onChangeValue={handleChangeValue}
      onSubmitEditing={handleSubmitEditing}
      onEndEditing={handleEndEditing}
      onKeyPress={handleKeyPress}
      fontSize={fontSize}
      fontWeight={(rest.fontWeight ?? textStyle.fontWeight) as string}
      fontFamily={(rest.fontFamily ?? textStyle.fontFamily) as string}
      fontStyle={(rest.fontStyle ?? textStyle.fontStyle) as 'normal' | 'italic'}
      color={(rest.color ?? textStyle.color) as ColorValue}
      borderWidth={borderStyle.borderWidth as number}
      borderColor={borderStyle.borderColor as ColorValue}
      borderRadius={borderStyle.borderRadius as number}
      textAlign={
        (rest.textAlign ?? textStyle.textAlign) as
          'auto' | 'left' | 'right' | 'center' | 'justify'
      }
      onFocus={() => {
        focusedRef.current = true;
        rest.onFocus?.();
      }}
      onBlur={() => {
        focusedRef.current = false;
        rest.onBlur?.();
      }}
    />
  );
});
