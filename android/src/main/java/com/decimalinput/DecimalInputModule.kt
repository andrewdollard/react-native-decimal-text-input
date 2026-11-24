package com.decimalinput

import com.facebook.react.bridge.ReactApplicationContext

class DecimalInputModule(reactContext: ReactApplicationContext) :
  NativeDecimalInputSpec(reactContext) {

  override fun multiply(a: Double, b: Double): Double {
    return a * b
  }

  companion object {
    const val NAME = NativeDecimalInputSpec.NAME
  }
}
