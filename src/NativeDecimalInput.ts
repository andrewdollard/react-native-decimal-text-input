import { TurboModuleRegistry, type TurboModule } from 'react-native';

export interface Spec extends TurboModule {
  /**
   * Formats a raw digit string (e.g. "123") as a decimal amount
   * (e.g. "1.23") according to the given format options.
   *
   * Returns an empty string when `digits` contains no digits.
   */
  format(
    digits: string,
    precision: number,
    decimalSeparator: string,
    groupSeparator: string,
    prefix: string,
    suffix: string
  ): string;
}

export default TurboModuleRegistry.getEnforcing<Spec>('DecimalInput');
