package com.decimalinput

import android.content.Context
import android.graphics.Typeface
import android.os.Build
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.util.TypedValue
import android.view.ActionMode
import android.view.Gravity
import android.view.KeyEvent
import android.view.Menu
import android.view.MenuItem
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import androidx.appcompat.widget.AppCompatEditText

class DecimalInputView(context: Context) : AppCompatEditText(context) {
  var precision: Int = 2
  var decimalSeparator: String = "."
  var groupSeparator: String = ","
  var prefix: String = ""
  var suffix: String = ""
  var maxLength: Int = 0
  var blurOnSubmit: Boolean = false
  var editableValue: Boolean = true
  var readOnlyValue: Boolean = false

  fun updateEditable() {
    val editable = editableValue && !readOnlyValue
    isFocusable = editable
    isFocusableInTouchMode = editable
    isLongClickable = editable
  }

  var onValueChange: ((String) -> Unit)? = null
  var onFocusChangeEvent: ((Boolean) -> Unit)? = null
  var onSubmitEditingEvent: ((String) -> Unit)? = null
  var onEndEditingEvent: ((String) -> Unit)? = null
  var onKeyPressEvent: ((String) -> Unit)? = null

  private val digits = StringBuilder()
  private var ignoreChanges = false
  private var pinningSelection = false
  private var emitChanges = true

  private var fontSizeValue: Float = 17f
  private var allowFontScaling: Boolean = true
  private var maxFontSizeMultiplier: Float = 0f
  private var fontFamilyValue: String? = null
  private var fontStyleValue: String = "normal"
  private var fontWeightValue: String = "400"
  private var textAlignValue: String = "auto"
  private var imeAction: Int = EditorInfo.IME_ACTION_NONE

  init {
    inputType = InputType.TYPE_CLASS_NUMBER
    // Let the host view's style (border, background) show instead of the
    // platform EditText underline.
    background = null
    setPadding(0, 0, 0, 0)
    applyFontSize()

    // The caret is pinned to the end, so a selection can never exist.
    // Remove "Select All" from the floating selection menu.
    customSelectionActionModeCallback = object : ActionMode.Callback {
      override fun onCreateActionMode(mode: ActionMode, menu: Menu): Boolean {
        menu.removeItem(android.R.id.selectAll)
        return true
      }

      override fun onPrepareActionMode(mode: ActionMode, menu: Menu): Boolean = false
      override fun onActionItemClicked(mode: ActionMode, item: MenuItem): Boolean = false
      override fun onDestroyActionMode(mode: ActionMode) = Unit
    }

    addTextChangedListener(object : TextWatcher {
      override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
      override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit

      override fun afterTextChanged(s: Editable?) {
        if (ignoreChanges) return
        var next = normalizeDigits(s?.toString() ?: "")
        if (next == digits.toString()) {
          // A separator or affix character was deleted: drop the last digit.
          next = digits.toString().dropLast(1)
        }
        setDigits(next)
      }
    })

    setOnFocusChangeListener { _, hasFocus ->
      onFocusChangeEvent?.invoke(hasFocus)
      if (!hasFocus) onEndEditingEvent?.invoke(digits.toString())
    }

    setOnEditorActionListener { _, actionId, event ->
      if (actionId != EditorInfo.IME_ACTION_NONE ||
        event?.keyCode == KeyEvent.KEYCODE_ENTER
      ) {
        onSubmitEditingEvent?.invoke(digits.toString())
        if (blurOnSubmit) {
          clearFocus()
          hideKeyboard()
        }
        true
      } else {
        false
      }
    }

    setOnKeyListener { _, keyCode, event ->
      if (event.action != KeyEvent.ACTION_DOWN) return@setOnKeyListener false
      val key = when (keyCode) {
        KeyEvent.KEYCODE_DEL -> "Backspace"
        KeyEvent.KEYCODE_ENTER -> "Enter"
        else ->
          if (event.unicodeChar > 0) event.unicodeChar.toChar().toString()
          else return@setOnKeyListener false
      }
      onKeyPressEvent?.invoke(key)
      false
    }
  }

  /** Programmatic set from props or commands. Emits the change event. */
  fun setDigits(raw: String) {
    var normalized = normalizeDigits(raw)
    if (maxLength > 0 && normalized.length > maxLength) {
      normalized = normalized.substring(0, maxLength)
    }
    if (normalized == digits.toString()) {
      applyText()
      return
    }
    digits.clear().append(normalized)
    applyText()
    if (emitChanges) onValueChange?.invoke(digits.toString())
  }

  /** Controlled-mode set from the `digits` prop: never emits. */
  fun setDigitsFromProps(raw: String) {
    emitChanges = false
    setDigits(raw)
    emitChanges = true
  }

  fun clearDigits() {
    if (digits.isNotEmpty()) {
      digits.clear()
      applyText()
    }
    onValueChange?.invoke("")
  }

  // Editable insert/delete route through the same TextWatcher pipeline as
  // real keystrokes, so E2E tests exercise the production code path.
  fun simulateType(text: String) {
    text.forEach { c -> editableText.insert(length(), c.toString()) }
  }

  fun simulateDeleteBackward() {
    if (length() > 0) editableText.delete(length() - 1, length())
  }

  /** Re-renders the current digits after a format prop change. */
  fun applyFormat() {
    var normalized = digits.toString()
    if (maxLength > 0 && normalized.length > maxLength) {
      normalized = normalized.substring(0, maxLength)
      digits.clear().append(normalized)
    }
    applyText()
  }

  fun currentDigits(): String = digits.toString()

  fun showKeyboard() {
    requestFocus()
    post {
      val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
      imm.showSoftInput(this, InputMethodManager.SHOW_IMPLICIT)
    }
  }

  fun hideKeyboard() {
    val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
    imm.hideSoftInputFromWindow(windowToken, 0)
  }

  fun setFontSizeValue(value: Float) {
    fontSizeValue = value
    applyFontSize()
  }

  fun setAllowFontScalingFlag(value: Boolean) {
    allowFontScaling = value
    applyFontSize()
  }

  fun setMaxFontSizeMultiplierValue(value: Float) {
    maxFontSizeMultiplier = value
    applyFontSize()
  }

  fun setFontFamilyValue(value: String?) {
    fontFamilyValue = value
    applyTypeface()
  }

  fun setFontStyleValue(value: String) {
    fontStyleValue = value
    applyTypeface()
  }

  fun setFontWeightValue(value: String) {
    fontWeightValue = value
    applyTypeface()
  }

  fun setTextAlignValue(value: String) {
    textAlignValue = value
    gravity = Gravity.CENTER_VERTICAL or when (textAlignValue) {
      "center" -> Gravity.CENTER_HORIZONTAL
      "right" -> Gravity.END
      else -> Gravity.START
    }
  }

  fun setCursorColorValue(color: Int?) {
    if (color == null) return
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      val drawable = textCursorDrawable
      drawable?.setTint(color)
      textCursorDrawable = drawable
    }
  }

  fun setSelectionColorValue(color: Int?) {
    if (color != null) highlightColor = color
  }

  fun setReturnKeyTypeValue(value: String?) {
    imeAction = when (value?.lowercase()) {
      "done" -> EditorInfo.IME_ACTION_DONE
      "go" -> EditorInfo.IME_ACTION_GO
      "next" -> EditorInfo.IME_ACTION_NEXT
      "none" -> EditorInfo.IME_ACTION_NONE
      "previous" -> EditorInfo.IME_ACTION_PREVIOUS
      "search" -> EditorInfo.IME_ACTION_SEARCH
      "send" -> EditorInfo.IME_ACTION_SEND
      else -> EditorInfo.IME_ACTION_NONE
    }
    imeOptions = imeAction
  }

  fun setReturnKeyLabelValue(value: String?) {
    setImeActionLabel(value, imeAction)
  }

  private fun applyFontSize() {
    val density = resources.displayMetrics.density
    val fontScale = resources.configuration.fontScale
    val scale = if (allowFontScaling) {
      if (maxFontSizeMultiplier > 0) minOf(fontScale, maxFontSizeMultiplier)
      else fontScale
    } else {
      1f
    }
    setTextSize(TypedValue.COMPLEX_UNIT_PX, fontSizeValue * density * scale)
  }

  private fun applyTypeface() {
    var style = Typeface.NORMAL
    when (fontWeightValue.lowercase()) {
      "bold", "700", "800", "900" -> style = Typeface.BOLD
    }
    if (fontStyleValue == "italic") style = style or Typeface.ITALIC
    typeface = Typeface.create(fontFamilyValue, style)
  }

  private fun applyText() {
    val formatted = format(digits.toString())
    ignoreChanges = true
    setText(formatted)
    ignoreChanges = false
    pinSelectionToEnd()
  }

  override fun onSelectionChanged(selStart: Int, selEnd: Int) {
    super.onSelectionChanged(selStart, selEnd)
    if (!pinningSelection && (selStart != length() || selEnd != length())) {
      pinSelectionToEnd()
    }
  }

  private fun pinSelectionToEnd() {
    pinningSelection = true
    setSelection(length())
    pinningSelection = false
  }

  private fun format(rawDigits: String): String {
    var clean = rawDigits.filter { it in '0'..'9' }.dropWhile { it == '0' }
    if (clean.isEmpty()) {
      if (rawDigits.none { it in '0'..'9' }) return ""
      clean = "0"
    }

    val prec = precision.coerceAtLeast(0)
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
    fun normalizeDigits(text: String): String =
      text.filter { it in '0'..'9' }.replace(Regex("^0+(?=\\d)"), "")
  }
}
