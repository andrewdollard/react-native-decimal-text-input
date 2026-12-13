# react-native-decimal-text-input

A native numeric-pad input for entering decimal (e.g. currency) values without typing the decimal separator:

```
type 1  →  0.01
type 2  →  0.12
type 3  →  1.23
```

Digit tracking and formatting happen **natively inside the platform text field** (iOS `UITextField`, Android `EditText`) via a Fabric component, so the displayed text is always formatted — no unformatted intermediate frames (no flicker). A TurboModule exposes the same formatter for use outside the input.

## Installation

```sh
npm install react-native-decimal-text-input
```

Requires the New Architecture (React Native 0.76+).

## Usage

```jsx
import { useState } from 'react';
import { DecimalInput } from 'react-native-decimal-text-input';

function PriceField() {
  const [amount, setAmount] = useState({ digits: '', value: 0 });

  return (
    <DecimalInput
      format={{ prefix: '$ ' }}
      placeholder="$ 0.00"
      onChangeValue={setAmount}
    />
  );
}
```

### `<DecimalInput>` props

The component mirrors the core `TextInput` interface where it makes sense for a numeric input. Text style keys (`fontSize`, `fontWeight`, `fontFamily`, `fontStyle`, `color`, `textAlign`) may be passed as props or inside `style`.

| Prop                            | Type                             | Default     | Description                                        |
| ------------------------------- | -------------------------------- | ----------- | -------------------------------------------------- |
| `format`                        | `DecimalInputFormat`             | see below   | How raw digits are rendered as they are typed      |
| `defaultDigits`                 | `string`                         | `''`        | Initial raw digits, e.g. `"123"` renders as `1.23` |
| `digits`                        | `string`                         | —           | Controlled raw digits (parent drives the value)    |
| `onChangeValue`                 | `(next) => void`                 | —           | Every user edit, with `{ digits, value }`          |
| `editable`                      | `boolean`                        | `true`      | Allow editing                                      |
| `readOnly`                      | `boolean`                        | `false`     | Same as `editable={false}`                         |
| `maxLength`                     | `number`                         | unlimited   | Maximum number of raw digits                       |
| `placeholder`                   | `string`                         | —           | Placeholder text                                   |
| `placeholderTextColor`          | `ColorValue`                     | —           | Placeholder color                                  |
| `fontSize`                      | `number`                         | `17`        | Text size                                          |
| `fontWeight`                    | `string`                         | `'400'`     | `'100'`–`'900'`, `'normal'`, `'bold'`              |
| `fontFamily`                    | `string`                         | —           | Font family name                                   |
| `fontStyle`                     | `'normal' \| 'italic'`           | `'normal'`  | Font style                                         |
| `textAlign`                     | `'auto' \| 'left' \| ...`        | `'auto'`    | Text alignment                                     |
| `color`                         | `ColorValue`                     | —           | Text color                                         |
| `selectionColor`                | `ColorValue`                     | —           | iOS: caret/selection tint                          |
| `cursorColor`                   | `ColorValue`                     | —           | Android: caret color                               |
| `allowFontScaling`              | `boolean`                        | `true`      | Honor system font size setting                     |
| `maxFontSizeMultiplier`         | `number`                         | `0` (none)  | Cap for font scaling                               |
| `autoFocus`                     | `boolean`                        | `false`     | Focus on mount                                     |
| `keyboardAppearance`            | `'default' \| 'light' \| 'dark'` | `'default'` | iOS only                                           |
| `clearButtonMode`               | `ClearButtonMode`                | `'never'`   | iOS only                                           |
| `clearTextOnFocus`              | `boolean`                        | `false`     | iOS only                                           |
| `returnKeyType`                 | `ReturnKeyType`                  | —           | Android only (iOS number pad has no return key)    |
| `returnKeyLabel`                | `string`                         | —           | Android only                                       |
| `blurOnSubmit`                  | `boolean`                        | `false`     | Android only                                       |
| `enablesReturnKeyAutomatically` | `boolean`                        | `false`     |                                                    |
| `inputAccessoryViewID`          | `string`                         | —           | iOS only: nativeID of an `InputAccessoryView`      |
| `onFocus` / `onBlur`            | `() => void`                     | —           | Focus events                                       |
| `onSubmitEditing`               | `(next) => void`                 | —           | Submit key, with `{ digits, value }`               |
| `onEndEditing`                  | `(next) => void`                 | —           | Editing ended, with `{ digits, value }`            |
| `onKeyPress`                    | `(key) => void`                  | —           | Key presses (hardware keyboards)                   |
| `style`                         | `StyleProp<TextStyle>`           | —           | Layout + text style (see note on height below)     |
| `accessibilityLabel`            | `string`                         | —           | Forwarded to the native text field                 |
| `accessibilityHint`             | `string`                         | —           | Forwarded to the native text field                 |
| `testID`                        | `string`                         | —           |                                                    |

Intentionally not supported (by design): `value`/`onChangeText` (use `digits`/`onChangeValue`), `keyboardType`/`inputMode` (fixed to the number pad), `selection`/`onSelectionChange` (the caret is pinned to the end), `multiline`, `secureTextEntry`, autocorrect/autocapitalize/spellcheck, autofill.

### Ref methods

```tsx
const ref = useRef<DecimalInputRef>(null);

ref.current?.focus();
ref.current?.blur();
ref.current?.clear();
ref.current?.isFocused(); // boolean
// E2E testing helpers — drive the real native input pipeline:
ref.current?.simulateType('123');
ref.current?.simulateDeleteBackward();
```

### `DecimalInputFormat`

| Option             | Type     | Default | Description                                  |
| ------------------ | -------- | ------- | -------------------------------------------- |
| `precision`        | `number` | `2`     | Number of fraction digits                    |
| `prefix`           | `string` | `''`    | Text prepended to the value, e.g. `'$ '`     |
| `suffix`           | `string` | `''`    | Text appended to the value, e.g. `' €'`      |
| `decimalSeparator` | `string` | `'.'`   | Separator between integer and fraction parts |
| `groupSeparator`   | `string` | `','`   | Thousands separator; `''` disables grouping  |

### `formatDigits(digits, format?)`

Formats a raw digit string outside of the input, via the TurboModule:

```js
import { formatDigits } from 'react-native-decimal-text-input';

formatDigits('1234567');                       // "12,345.67"
formatDigits('123', { prefix: '$ ' });         // "$ 1.23"
formatDigits('123', { decimalSeparator: ',',   // "1,23 €"
                      suffix: ' €',
                      groupSeparator: '.' });
```

## Notes

- The caret is always pinned to the end of the input; deleting a separator or affix character removes the last digit.
- Fabric leaf views have no intrinsic text measurement, so the component applies a default height of roughly `fontSize * 1.9`. Override with `style.height` / `style.minHeight` if needed.
- The numeric value is also derivable from digits: `value = Number(digits) / 10 ** precision`.

## Running the demo app

The `example/` workspace contains a demo app with format variants, command buttons (focus/blur/clear/editable), and an on-device self-test runner.

```sh
yarn install

# Start Metro on port 8099 (the demo is configured for 8099 on both
# platforms to avoid clashing with other dev servers on 8081)
yarn example start --port 8099

# iOS — install pods once, then build & run
cd example/ios && pod install && cd ../..
yarn example ios

# Android — start an emulator or connect a device, then
yarn example android
```

The Metro port is baked into the example via `jsLocation` in `SceneDelegate.swift` (iOS) and `reactNativeDevServerPort` in `example/android/gradle.properties` (Android), so any Metro port works as long as it matches.

## Running the tests

```sh
yarn test        # Jest unit tests (digit normalization, value conversion)
yarn typecheck   # TypeScript
yarn lint        # ESLint
yarn prepare     # Library build (react-native-builder-bob)
```

There are also **on-device self tests**: launch the demo app, scroll to *Self tests*, and tap **Run self tests**. This runs 11 checks against the TurboModule formatter and the live native input pipeline (typing, deleting, leading zeros, `maxLength`) via the `simulateType` / `simulateDeleteBackward` ref helpers — the same helpers you can use in your own E2E tests (Detox, Maestro, etc.).

## Contributing

- [Development workflow](CONTRIBUTING.md#development-workflow)
- [Sending a pull request](CONTRIBUTING.md#sending-a-pull-request)
- [Code of conduct](CODE_OF_CONDUCT.md)

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
