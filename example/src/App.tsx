import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  DecimalInput,
  formatDigits,
  type DecimalInputFormat,
  type DecimalInputRef,
  type DecimalInputValue,
} from 'react-native-decimal-text-input';

interface DemoProps {
  title: string;
  format?: DecimalInputFormat;
  placeholder?: string;
  autoFocus?: boolean;
  maxLength?: number;
  editable?: boolean;
  keyboardAppearance?: 'default' | 'light' | 'dark';
  selectionColor?: string;
  inputRef?: React.RefObject<DecimalInputRef | null>;
}

function Demo({
  title,
  format,
  placeholder,
  autoFocus,
  maxLength,
  editable,
  keyboardAppearance,
  selectionColor,
  inputRef,
}: DemoProps) {
  const [current, setCurrent] = useState<DecimalInputValue>({
    digits: '',
    value: 0,
  });

  return (
    <View style={styles.demo}>
      <Text style={styles.demoTitle}>{title}</Text>
      <DecimalInput
        ref={inputRef}
        style={styles.input}
        fontSize={22}
        color="#11181C"
        format={format}
        placeholder={placeholder}
        placeholderTextColor="#9BA1A6"
        autoFocus={autoFocus}
        maxLength={maxLength}
        editable={editable}
        keyboardAppearance={keyboardAppearance}
        selectionColor={selectionColor}
        onChangeValue={setCurrent}
      />
      <Text style={styles.readout}>
        digits: {current.digits || '—'} value:{' '}
        {current.value.toFixed(format?.precision ?? 2)}
      </Text>
    </View>
  );
}

function CommandButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function SelfTests() {
  const fieldRef = useRef<DecimalInputRef>(null);
  const maxFieldRef = useRef<DecimalInputRef>(null);
  const latestDigits = useRef('');
  const latestMaxDigits = useRef('');
  const [results, setResults] = useState<string[]>([]);

  const run = async () => {
    const log: string[] = [];
    const check = (name: string, actual: unknown, expected: unknown) => {
      const pass = JSON.stringify(actual) === JSON.stringify(expected);
      log.push(
        `${pass ? 'PASS' : 'FAIL'} ${name}` +
          (pass
            ? ''
            : ` — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
      );
    };

    // TurboModule formatter
    check('format 1234567', formatDigits('1234567'), '12,345.67');
    check('format prefix', formatDigits('123', { prefix: '$ ' }), '$ 1.23');
    check(
      'format eur',
      formatDigits('123456', {
        suffix: ' €',
        decimalSeparator: ',',
        groupSeparator: '.',
      }),
      '1.234,56 €'
    );
    check(
      'format precision 0',
      formatDigits('12345', { precision: 0, groupSeparator: '' }),
      '12345'
    );
    check('format precision 4', formatDigits('12', { precision: 4 }), '0.0012');
    check('format empty', formatDigits(''), '');
    check('format zeros', formatDigits('000'), '0.00');

    // Native input pipeline (delegate path, same as real keystrokes)
    fieldRef.current?.clear();
    await sleep(50);
    latestDigits.current = '';
    fieldRef.current?.simulateType('1234567');
    await sleep(100);
    check('type 1234567', latestDigits.current, '1234567');

    fieldRef.current?.simulateDeleteBackward();
    fieldRef.current?.simulateDeleteBackward();
    await sleep(100);
    check('delete x2', latestDigits.current, '12345');

    fieldRef.current?.clear();
    await sleep(50);
    fieldRef.current?.simulateType('0007');
    await sleep(100);
    check('leading zeros collapse', latestDigits.current, '7');

    // maxLength
    maxFieldRef.current?.clear();
    await sleep(50);
    latestMaxDigits.current = '';
    maxFieldRef.current?.simulateType('123456789');
    await sleep(100);
    check('maxLength caps at 6', latestMaxDigits.current, '123456');

    setResults(log);
  };

  return (
    <View style={styles.demo}>
      <Text style={styles.demoTitle}>Self tests</Text>
      <DecimalInput
        ref={fieldRef}
        style={styles.input}
        fontSize={16}
        placeholder="test field"
        onChangeValue={(v) => {
          latestDigits.current = v.digits;
        }}
      />
      <DecimalInput
        ref={maxFieldRef}
        style={styles.input}
        fontSize={16}
        placeholder="max 6 field"
        maxLength={6}
        onChangeValue={(v) => {
          latestMaxDigits.current = v.digits;
        }}
      />
      <CommandButton label="Run self tests" onPress={run} />
      {results.map((line, i) => (
        <Text
          key={i}
          style={[
            styles.testLine,
            line.startsWith('PASS') ? styles.testPass : styles.testFail,
          ]}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

export default function App() {
  const commandInputRef = useRef<DecimalInputRef>(null);
  const [commandsEditable, setCommandsEditable] = useState(true);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        <Text style={styles.heading}>DecimalInput demo</Text>
        <Text style={styles.subheading}>
          Type on the numeric pad: 1 → 0.01, 2 → 0.12, 3 → 1.23
        </Text>

        <Demo title="Default (precision 2)" placeholder="0.00" autoFocus />
        <Demo
          title='US dollars, prefix "$ "'
          format={{ prefix: '$ ' }}
          placeholder="$ 0.00"
        />
        <Demo
          title='Euros, suffix " €", decimal ","'
          format={{
            suffix: ' €',
            decimalSeparator: ',',
            groupSeparator: '.',
          }}
          placeholder="0,00 €"
        />
        <Demo
          title="No grouping, precision 0"
          format={{ precision: 0, groupSeparator: '' }}
          placeholder="0"
        />
        <Demo
          title="Precision 4"
          format={{ precision: 4 }}
          placeholder="0.0000"
        />

        <Demo title="Max 6 digits" placeholder="0.00" maxLength={6} />
        <Demo
          title="Dark keyboard, red caret"
          placeholder="0.00"
          keyboardAppearance="dark"
          selectionColor="#E5484D"
        />
        <Demo
          title={`Commands field (editable: ${commandsEditable})`}
          placeholder="0.00"
          inputRef={commandInputRef}
          editable={commandsEditable}
        />
        <View style={styles.buttonRow}>
          <CommandButton
            label="Focus"
            onPress={() => commandInputRef.current?.focus()}
          />
          <CommandButton
            label="Blur"
            onPress={() => commandInputRef.current?.blur()}
          />
          <CommandButton
            label="Clear"
            onPress={() => commandInputRef.current?.clear()}
          />
          <CommandButton
            label={commandsEditable ? 'Disable' : 'Enable'}
            onPress={() => setCommandsEditable((v) => !v)}
          />
        </View>

        <SelfTests />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingTop: 70,
  },
  content: {
    padding: 24,
    paddingBottom: 380,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#11181C',
  },
  subheading: {
    fontSize: 14,
    color: '#687076',
    marginTop: 8,
    marginBottom: 24,
  },
  demo: {
    marginBottom: 20,
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#687076',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#D7DBDF',
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  readout: {
    marginTop: 6,
    fontSize: 12,
    color: '#9BA1A6',
    fontVariant: ['tabular-nums'],
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: -8,
    marginBottom: 20,
  },
  button: {
    flex: 1,
    backgroundColor: '#11181C',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  testLine: {
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  testPass: {
    color: '#30A46C',
  },
  testFail: {
    color: '#E5484D',
  },
});
