package com.decimalinput

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.BackgroundStyleApplicator
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.uimanager.LengthPercentage
import com.facebook.react.uimanager.LengthPercentageType
import com.facebook.react.uimanager.events.Event
import com.facebook.react.uimanager.style.BorderRadiusProp
import com.facebook.react.uimanager.style.LogicalEdge
import com.facebook.react.viewmanagers.DecimalInputViewManagerDelegate
import com.facebook.react.viewmanagers.DecimalInputViewManagerInterface

private class DecimalInputEvent(
  surfaceId: Int,
  viewTag: Int,
  private val name: String,
  private val payload: WritableMap?
) : Event<DecimalInputEvent>(surfaceId, viewTag) {
  override fun getEventName(): String = name
  override fun getEventData(): WritableMap? = payload
}

@ReactModule(name = DecimalInputViewManager.NAME)
class DecimalInputViewManager : SimpleViewManager<DecimalInputView>(),
  DecimalInputViewManagerInterface<DecimalInputView> {
  private val mDelegate: ViewManagerDelegate<DecimalInputView> =
    DecimalInputViewManagerDelegate(this)

  override fun getDelegate(): ViewManagerDelegate<DecimalInputView> = mDelegate

  override fun getName(): String = NAME

  override fun createViewInstance(context: ThemedReactContext): DecimalInputView {
    val view = DecimalInputView(context)

    fun emit(eventName: String, payload: WritableMap?) {
      UIManagerHelper.getEventDispatcherForReactTag(context, view.id)
        ?.dispatchEvent(
          DecimalInputEvent(
            UIManagerHelper.getSurfaceId(context),
            view.id,
            eventName,
            payload
          )
        )
    }

    fun valuePayload(digits: String): WritableMap = Arguments.createMap().apply {
      putString("digits", digits)
      val value = if (digits.isEmpty()) 0.0
        else digits.toDouble() / Math.pow(10.0, view.precision.toDouble())
      putDouble("value", value)
    }

    view.onValueChange = { digits -> emit("topChangeValue", valuePayload(digits)) }
    view.onSubmitEditingEvent = { digits -> emit("topSubmitEditing", valuePayload(digits)) }
    view.onEndEditingEvent = { digits -> emit("topEndEditing", valuePayload(digits)) }
    view.onKeyPressEvent = { key ->
      emit("topKeyPress", Arguments.createMap().apply { putString("key", key) })
    }
    view.onFocusChangeEvent = { hasFocus ->
      val payload = Arguments.createMap().apply { putInt("target", view.id) }
      emit(if (hasFocus) "topFocus" else "topBlur", payload)
    }

    return view
  }

  // Commands

  override fun focus(view: DecimalInputView?) {
    view?.showKeyboard()
  }

  override fun blur(view: DecimalInputView?) {
    view ?: return
    view.clearFocus()
    view.hideKeyboard()
  }

  override fun clear(view: DecimalInputView?) {
    view?.clearDigits()
  }

  override fun simulateType(view: DecimalInputView?, text: String) {
    view?.simulateType(text)
  }

  override fun simulateDeleteBackward(view: DecimalInputView?) {
    view?.simulateDeleteBackward()
  }

  // Format

  @ReactProp(name = "precision")
  override fun setPrecision(view: DecimalInputView?, value: Int) {
    view ?: return
    view.precision = value
    view.applyFormat()
  }

  @ReactProp(name = "decimalSeparator")
  override fun setDecimalSeparator(view: DecimalInputView?, value: String?) {
    view ?: return
    view.decimalSeparator = value ?: "."
    view.applyFormat()
  }

  @ReactProp(name = "groupSeparator")
  override fun setGroupSeparator(view: DecimalInputView?, value: String?) {
    view ?: return
    view.groupSeparator = value ?: ","
    view.applyFormat()
  }

  @ReactProp(name = "prefix")
  override fun setPrefix(view: DecimalInputView?, value: String?) {
    view ?: return
    view.prefix = value ?: ""
    view.applyFormat()
  }

  @ReactProp(name = "suffix")
  override fun setSuffix(view: DecimalInputView?, value: String?) {
    view ?: return
    view.suffix = value ?: ""
    view.applyFormat()
  }

  // Value

  @ReactProp(name = "defaultDigits")
  override fun setDefaultDigits(view: DecimalInputView?, value: String?) {
    view?.setDigitsFromProps(value ?: "")
  }

  @ReactProp(name = "digits")
  override fun setDigits(view: DecimalInputView?, value: String?) {
    view?.setDigitsFromProps(value ?: "")
  }

  // Editing

  @ReactProp(name = "editable")
  override fun setEditable(view: DecimalInputView?, value: Boolean) {
    view ?: return
    view.editableValue = value
    view.updateEditable()
  }

  @ReactProp(name = "readOnly")
  override fun setReadOnly(view: DecimalInputView?, value: Boolean) {
    view ?: return
    view.readOnlyValue = value
    view.updateEditable()
  }

  @ReactProp(name = "maxLength")
  override fun setMaxLength(view: DecimalInputView?, value: Int) {
    view ?: return
    view.maxLength = value
    view.applyFormat()
  }

  // Appearance

  @ReactProp(name = "placeholder")
  override fun setPlaceholder(view: DecimalInputView?, value: String?) {
    view?.hint = value
  }

  @ReactProp(name = "placeholderTextColor")
  override fun setPlaceholderTextColor(view: DecimalInputView?, value: Int?) {
    view ?: return
    if (value != null) view.setHintTextColor(value)
  }

  @ReactProp(name = "fontSize")
  override fun setFontSize(view: DecimalInputView?, value: Float) {
    view?.setFontSizeValue(value)
  }

  @ReactProp(name = "fontWeight")
  override fun setFontWeight(view: DecimalInputView?, value: String?) {
    view?.setFontWeightValue(value ?: "400")
  }

  @ReactProp(name = "fontFamily")
  override fun setFontFamily(view: DecimalInputView?, value: String?) {
    view?.setFontFamilyValue(value)
  }

  @ReactProp(name = "fontStyle")
  override fun setFontStyle(view: DecimalInputView?, value: String?) {
    view?.setFontStyleValue(value ?: "normal")
  }

  @ReactProp(name = "textAlign")
  override fun setTextAlign(view: DecimalInputView?, value: String?) {
    view?.setTextAlignValue(value ?: "auto")
  }

  @ReactProp(name = "color")
  override fun setColor(view: DecimalInputView?, value: Int?) {
    view ?: return
    if (value != null) view.setTextColor(value)
  }

  // Border style keys are Yoga-owned on Android and never reach custom
  // Fabric components; the JS wrapper forwards them as explicit props.

  @ReactProp(name = "borderWidth")
  override fun setBorderWidth(view: DecimalInputView?, value: Float) {
    view ?: return
    BackgroundStyleApplicator.setBorderWidth(view, LogicalEdge.ALL, value)
  }

  @ReactProp(name = "borderColor")
  override fun setBorderColor(view: DecimalInputView?, value: Int?) {
    view ?: return
    BackgroundStyleApplicator.setBorderColor(view, LogicalEdge.ALL, value)
  }

  @ReactProp(name = "borderRadius")
  override fun setBorderRadius(view: DecimalInputView?, value: Float) {
    view ?: return
    BackgroundStyleApplicator.setBorderRadius(
      view,
      BorderRadiusProp.BORDER_RADIUS,
      LengthPercentage(value, LengthPercentageType.POINT)
    )
  }

  @ReactProp(name = "selectionColor")
  override fun setSelectionColor(view: DecimalInputView?, value: Int?) {
    view?.setSelectionColorValue(value)
  }

  @ReactProp(name = "cursorColor")
  override fun setCursorColor(view: DecimalInputView?, value: Int?) {
    view?.setCursorColorValue(value)
  }

  @ReactProp(name = "allowFontScaling")
  override fun setAllowFontScaling(view: DecimalInputView?, value: Boolean) {
    view?.setAllowFontScalingFlag(value)
  }

  @ReactProp(name = "maxFontSizeMultiplier")
  override fun setMaxFontSizeMultiplier(view: DecimalInputView?, value: Float) {
    view?.setMaxFontSizeMultiplierValue(value)
  }

  // Keyboard

  @ReactProp(name = "autoFocus")
  override fun setAutoFocus(view: DecimalInputView?, value: Boolean) {
    if (value) view?.showKeyboard()
  }

  @ReactProp(name = "keyboardAppearance")
  override fun setKeyboardAppearance(view: DecimalInputView?, value: String?) = Unit

  @ReactProp(name = "clearButtonMode")
  override fun setClearButtonMode(view: DecimalInputView?, value: String?) = Unit

  @ReactProp(name = "clearTextOnFocus")
  override fun setClearTextOnFocus(view: DecimalInputView?, value: Boolean) = Unit

  @ReactProp(name = "returnKeyType")
  override fun setReturnKeyType(view: DecimalInputView?, value: String?) {
    view?.setReturnKeyTypeValue(value)
  }

  @ReactProp(name = "returnKeyLabel")
  override fun setReturnKeyLabel(view: DecimalInputView?, value: String?) {
    view?.setReturnKeyLabelValue(value)
  }

  @ReactProp(name = "blurOnSubmit")
  override fun setBlurOnSubmit(view: DecimalInputView?, value: Boolean) {
    view ?: return
    view.blurOnSubmit = value
  }

  @ReactProp(name = "enablesReturnKeyAutomatically")
  override fun setEnablesReturnKeyAutomatically(view: DecimalInputView?, value: Boolean) = Unit

  @ReactProp(name = "inputAccessoryViewID")
  override fun setInputAccessoryViewID(view: DecimalInputView?, value: String?) = Unit

  companion object {
    const val NAME = "DecimalInputView"
  }
}
