package com.decimalinput

import com.facebook.react.bridge.ReactApplicationContext

class DecimalInputModule(reactContext: ReactApplicationContext) :
  NativeDecimalInputSpec(reactContext) {

  override fun format(
    digits: String,
    precision: Double,
    decimalSeparator: String,
    groupSeparator: String,
    prefix: String,
    suffix: String
  ): String {
    var clean = digits.filter { it in '0'..'9' }.dropWhile { it == '0' }
    if (clean.isEmpty()) {
      if (digits.none { it in '0'..'9' }) return ""
      clean = "0"
    }

    val prec = precision.toInt().coerceAtLeast(0)
    val padded = clean.padStart(prec + 1, '0')
    val integerPart = padded.dropLast(prec)
    val fractionPart = padded.takeLast(prec)

    val grouped = StringBuilder()
    integerPart.reversed().forEachIndexed { index, c ->
      if (index > 0 && index % 3 == 0 && groupSeparator.isNotEmpty()) {
        grouped.append(groupSeparator)
      }
      grouped.append(c)
    }
    grouped.reverse()

    return buildString {
      append(prefix)
      append(grouped)
      if (prec > 0) {
        append(decimalSeparator)
        append(fractionPart)
      }
      append(suffix)
    }
  }

  companion object {
    const val NAME = NativeDecimalInputSpec.NAME
  }
}
