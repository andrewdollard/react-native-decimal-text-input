import {
  codegenNativeCommands,
  codegenNativeComponent,
  type CodegenTypes,
  type ColorValue,
  type HostComponent,
  type ViewProps,
} from 'react-native';
import type * as React from 'react';

export type ChangeValueEvent = Readonly<{
  digits: string;
  value: CodegenTypes.Double;
}>;

export type KeyPressEvent = Readonly<{
  key: string;
}>;

interface NativeProps extends ViewProps {
  // Format
  /** Number of fraction digits. */
  precision?: CodegenTypes.WithDefault<CodegenTypes.Int32, 2>;
  /** Separator between the integer and fraction parts. */
  decimalSeparator?: CodegenTypes.WithDefault<string, '.'>;
  /** Thousands separator. Empty string disables grouping. */
  groupSeparator?: CodegenTypes.WithDefault<string, ','>;
  /** Text prepended to the formatted value, e.g. "$ ". */
  prefix?: CodegenTypes.WithDefault<string, ''>;
  /** Text appended to the formatted value, e.g. " €". */
  suffix?: CodegenTypes.WithDefault<string, ''>;

  // Value
  /** Initial raw digits, e.g. "123" renders as "1.23" with precision 2. */
  defaultDigits?: CodegenTypes.WithDefault<string, ''>;
  /** Controlled raw digits. When set, the parent drives the value. */
  digits?: CodegenTypes.WithDefault<string, ''>;

  // Editing
  editable?: CodegenTypes.WithDefault<boolean, true>;
  readOnly?: CodegenTypes.WithDefault<boolean, false>;
  /** Maximum number of raw digits. 0 means unlimited. */
  maxLength?: CodegenTypes.WithDefault<CodegenTypes.Int32, 0>;

  // Appearance
  placeholder?: string;
  placeholderTextColor?: ColorValue;
  fontSize?: CodegenTypes.WithDefault<CodegenTypes.Float, 17>;
  fontWeight?: CodegenTypes.WithDefault<string, '400'>;
  fontFamily?: string;
  fontStyle?: CodegenTypes.WithDefault<string, 'normal'>;
  textAlign?: CodegenTypes.WithDefault<string, 'auto'>;
  color?: ColorValue;
  // Border style keys are Yoga-owned on Android and never reach custom
  // Fabric components, so the JS wrapper forwards them as explicit props.
  borderWidth?: CodegenTypes.WithDefault<CodegenTypes.Float, 0>;
  borderColor?: ColorValue;
  borderRadius?: CodegenTypes.WithDefault<CodegenTypes.Float, 0>;
  /** iOS: caret/selection tint. */
  selectionColor?: ColorValue;
  /** Android: caret color. iOS: highlight color. */
  cursorColor?: ColorValue;
  allowFontScaling?: CodegenTypes.WithDefault<boolean, true>;
  /** 0 means no cap. */
  maxFontSizeMultiplier?: CodegenTypes.WithDefault<CodegenTypes.Float, 0>;

  // Keyboard
  autoFocus?: CodegenTypes.WithDefault<boolean, false>;
  /** iOS only: 'default' | 'light' | 'dark'. */
  keyboardAppearance?: CodegenTypes.WithDefault<string, 'default'>;
  /** iOS only: 'never' | 'while-editing' | 'unless-editing' | 'always'. */
  clearButtonMode?: CodegenTypes.WithDefault<string, 'never'>;
  /** iOS only. */
  clearTextOnFocus?: CodegenTypes.WithDefault<boolean, false>;
  /** Android only. iOS number pad has no return key. */
  returnKeyType?: string;
  /** Android only. */
  returnKeyLabel?: string;
  /** Android only. */
  blurOnSubmit?: CodegenTypes.WithDefault<boolean, false>;
  enablesReturnKeyAutomatically?: CodegenTypes.WithDefault<boolean, false>;
  /** iOS only: nativeID of an InputAccessoryView. */
  inputAccessoryViewID?: string;

  // Events
  /** Emitted synchronously on every user edit with the new raw digits. */
  onChangeValue?: CodegenTypes.DirectEventHandler<ChangeValueEvent>;
  // These are bubbling events in RN's BaseViewConfig, so they must be
  // declared as bubbling here as well or registration fails.
  onSubmitEditing?: CodegenTypes.BubblingEventHandler<ChangeValueEvent>;
  onEndEditing?: CodegenTypes.BubblingEventHandler<ChangeValueEvent>;
  onKeyPress?: CodegenTypes.BubblingEventHandler<KeyPressEvent>;
}

type ComponentType = HostComponent<NativeProps>;

interface NativeCommands {
  focus(viewRef: React.ElementRef<ComponentType>): void;
  blur(viewRef: React.ElementRef<ComponentType>): void;
  clear(viewRef: React.ElementRef<ComponentType>): void;
  /**
   * Drives the native text pipeline as if the user typed `text`
   * (one insertion per character). Intended for E2E tests.
   */
  simulateType(viewRef: React.ElementRef<ComponentType>, text: string): void;
  /** Simulates a single backward delete. Intended for E2E tests. */
  simulateDeleteBackward(viewRef: React.ElementRef<ComponentType>): void;
}

export const Commands = codegenNativeCommands<NativeCommands>({
  supportedCommands: [
    'focus',
    'blur',
    'clear',
    'simulateType',
    'simulateDeleteBackward',
  ],
});

export default codegenNativeComponent<NativeProps>('DecimalInputView');
