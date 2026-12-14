#import "DecimalInputView.h"
#import "DecimalInputFormatter.h"

#import <React/RCTConversions.h>

#import <react/renderer/components/DecimalInputSpec/ComponentDescriptors.h>
#import <react/renderer/components/DecimalInputSpec/EventEmitters.h>
#import <react/renderer/components/DecimalInputSpec/Props.h>
#import <react/renderer/components/DecimalInputSpec/RCTComponentViewHelpers.h>

using namespace facebook::react;

static UIFontWeight DIUIFontWeightFromString(NSString *weight)
{
  static NSDictionary<NSString *, NSNumber *> *mapping;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    mapping = @{
      @"100" : @(UIFontWeightUltraLight),
      @"200" : @(UIFontWeightThin),
      @"300" : @(UIFontWeightLight),
      @"400" : @(UIFontWeightRegular),
      @"normal" : @(UIFontWeightRegular),
      @"500" : @(UIFontWeightMedium),
      @"600" : @(UIFontWeightSemibold),
      @"700" : @(UIFontWeightBold),
      @"bold" : @(UIFontWeightBold),
      @"800" : @(UIFontWeightHeavy),
      @"900" : @(UIFontWeightBlack),
    };
  });
  NSNumber *value = mapping[weight.lowercaseString];
  return value ? (UIFontWeight)value.doubleValue : UIFontWeightRegular;
}

static NSTextAlignment DIUITextAlignmentFromString(NSString *align)
{
  if ([align isEqualToString:@"left"]) {
    return NSTextAlignmentLeft;
  }
  if ([align isEqualToString:@"center"]) {
    return NSTextAlignmentCenter;
  }
  if ([align isEqualToString:@"right"]) {
    return NSTextAlignmentRight;
  }
  if ([align isEqualToString:@"justify"]) {
    return NSTextAlignmentJustified;
  }
  return NSTextAlignmentNatural;
}

static UIKeyboardAppearance DIUIKeyboardAppearanceFromString(NSString *appearance)
{
  if ([appearance isEqualToString:@"light"]) {
    return UIKeyboardAppearanceLight;
  }
  if ([appearance isEqualToString:@"dark"]) {
    return UIKeyboardAppearanceDark;
  }
  return UIKeyboardAppearanceDefault;
}

static UITextFieldViewMode DIUITextFieldViewModeFromString(NSString *mode)
{
  if ([mode isEqualToString:@"while-editing"]) {
    return UITextFieldViewModeWhileEditing;
  }
  if ([mode isEqualToString:@"unless-editing"]) {
    return UITextFieldViewModeUnlessEditing;
  }
  if ([mode isEqualToString:@"always"]) {
    return UITextFieldViewModeAlways;
  }
  return UITextFieldViewModeNever;
}

static UIReturnKeyType DIUIReturnKeyTypeFromString(NSString *type)
{
  static NSDictionary<NSString *, NSNumber *> *mapping;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    mapping = @{
      @"done" : @(UIReturnKeyDone),
      @"go" : @(UIReturnKeyGo),
      @"next" : @(UIReturnKeyNext),
      @"search" : @(UIReturnKeySearch),
      @"send" : @(UIReturnKeySend),
      @"google" : @(UIReturnKeyGoogle),
      @"join" : @(UIReturnKeyJoin),
      @"route" : @(UIReturnKeyRoute),
      @"yahoo" : @(UIReturnKeyYahoo),
      @"emergency-call" : @(UIReturnKeyEmergencyCall),
    };
  });
  NSNumber *value = mapping[type.lowercaseString];
  return value ? (UIReturnKeyType)value.integerValue : UIReturnKeyDefault;
}

// The caret is pinned to the end, so a selection can never exist. Hide
// "Select"/"Select All" from the edit menu; the system filters the menu
// through canPerformAction on both the old and new (iOS 16+) menus.
@interface DecimalInputTextField : UITextField
@end

@implementation DecimalInputTextField
- (BOOL)canPerformAction:(SEL)action withSender:(id)sender
{
  if (action == @selector(select:) || action == @selector(selectAll:)) {
    return NO;
  }
  return [super canPerformAction:action withSender:sender];
}
@end

@interface DecimalInputView () <UITextFieldDelegate, RCTDecimalInputViewViewProtocol>
@end

@implementation DecimalInputView {
  UITextField *_textField;
  NSMutableString *_digits;
  NSInteger _precision;
  NSString *_decimalSeparator;
  NSString *_groupSeparator;
  NSString *_prefix;
  NSString *_suffix;
  NSInteger _maxLength;
  CGFloat _fontSize;
  UIFontWeight _fontWeight;
  NSString *_fontFamily;
  BOOL _fontItalic;
  BOOL _allowFontScaling;
  CGFloat _maxFontSizeMultiplier;
  BOOL _blurOnSubmit;
  NSString *_inputAccessoryViewID;
  BOOL _pinningSelection;
  BOOL _autoFocus;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<
      DecimalInputViewComponentDescriptor>();
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps =
        std::make_shared<const DecimalInputViewProps>();
    _props = defaultProps;

    _digits = [NSMutableString string];
    _precision = 2;
    _decimalSeparator = @".";
    _groupSeparator = @",";
    _prefix = @"";
    _suffix = @"";
    _maxLength = 0;
    _fontSize = 17;
    _fontWeight = UIFontWeightRegular;
    _allowFontScaling = YES;
    _maxFontSizeMultiplier = 0;

    _textField = [[DecimalInputTextField alloc] init];
    _textField.delegate = self;
    _textField.keyboardType = UIKeyboardTypeNumberPad;
    [self applyFont];
    self.contentView = _textField;
  }
  return self;
}

- (void)updateProps:(Props::Shared const &)props
             oldProps:(Props::Shared const &)oldProps
{
  const auto &oldViewProps =
      *std::static_pointer_cast<DecimalInputViewProps const>(_props);
  const auto &newViewProps =
      *std::static_pointer_cast<DecimalInputViewProps const>(props);

  BOOL formatChanged = NO;

  if (oldViewProps.precision != newViewProps.precision) {
    _precision = newViewProps.precision;
    formatChanged = YES;
  }
  if (oldViewProps.decimalSeparator != newViewProps.decimalSeparator) {
    _decimalSeparator = RCTNSStringFromString(newViewProps.decimalSeparator);
    formatChanged = YES;
  }
  if (oldViewProps.groupSeparator != newViewProps.groupSeparator) {
    _groupSeparator = RCTNSStringFromString(newViewProps.groupSeparator);
    formatChanged = YES;
  }
  if (oldViewProps.prefix != newViewProps.prefix) {
    _prefix = RCTNSStringFromString(newViewProps.prefix);
    formatChanged = YES;
  }
  if (oldViewProps.suffix != newViewProps.suffix) {
    _suffix = RCTNSStringFromString(newViewProps.suffix);
    formatChanged = YES;
  }

  if (oldViewProps.maxLength != newViewProps.maxLength) {
    _maxLength = newViewProps.maxLength;
    if (_maxLength > 0 && (NSInteger)_digits.length > _maxLength) {
      [_digits setString:[_digits substringToIndex:(NSUInteger)_maxLength]];
      formatChanged = YES;
    }
  }

  // Controlled digits win over defaultDigits when both are set.
  if (oldViewProps.digits != newViewProps.digits) {
    NSString *next = [DecimalInputFormatter
        normalizeDigits:RCTNSStringFromString(newViewProps.digits)];
    if (![next isEqualToString:_digits]) {
      [_digits setString:next];
      formatChanged = YES;
    }
  } else if (oldViewProps.defaultDigits != newViewProps.defaultDigits) {
    NSString *next = [DecimalInputFormatter
        normalizeDigits:RCTNSStringFromStringNilIfEmpty(
                            newViewProps.defaultDigits)
                            ?: @""];
    if (![next isEqualToString:_digits]) {
      [_digits setString:next];
      formatChanged = YES;
    }
  }

  if (oldViewProps.placeholder != newViewProps.placeholder) {
    [self updatePlaceholder:RCTNSStringFromStringNilIfEmpty(
                                newViewProps.placeholder)
                      color:newViewProps.placeholderTextColor];
  } else if (oldViewProps.placeholderTextColor !=
             newViewProps.placeholderTextColor) {
    [self updatePlaceholder:_textField.placeholder
                      color:newViewProps.placeholderTextColor];
  }

  BOOL fontChanged = NO;
  if (oldViewProps.fontSize != newViewProps.fontSize) {
    _fontSize = newViewProps.fontSize;
    fontChanged = YES;
  }
  if (oldViewProps.fontWeight != newViewProps.fontWeight) {
    _fontWeight = DIUIFontWeightFromString(
        RCTNSStringFromStringNilIfEmpty(newViewProps.fontWeight) ?: @"400");
    fontChanged = YES;
  }
  if (oldViewProps.fontFamily != newViewProps.fontFamily) {
    _fontFamily = RCTNSStringFromStringNilIfEmpty(newViewProps.fontFamily);
    fontChanged = YES;
  }
  if (oldViewProps.fontStyle != newViewProps.fontStyle) {
    _fontItalic = [RCTNSStringFromString(newViewProps.fontStyle)
        isEqualToString:@"italic"];
    fontChanged = YES;
  }
  if (oldViewProps.allowFontScaling != newViewProps.allowFontScaling) {
    _allowFontScaling = newViewProps.allowFontScaling;
    fontChanged = YES;
  }
  if (oldViewProps.maxFontSizeMultiplier !=
      newViewProps.maxFontSizeMultiplier) {
    _maxFontSizeMultiplier = newViewProps.maxFontSizeMultiplier;
    fontChanged = YES;
  }
  if (fontChanged) {
    [self applyFont];
  }

  if (oldViewProps.color != newViewProps.color) {
    _textField.textColor = RCTUIColorFromSharedColor(newViewProps.color);
  }
  if (oldViewProps.selectionColor != newViewProps.selectionColor) {
    _textField.tintColor =
        RCTUIColorFromSharedColor(newViewProps.selectionColor);
  }
  if (oldViewProps.textAlign != newViewProps.textAlign) {
    _textField.textAlignment = DIUITextAlignmentFromString(
        RCTNSStringFromString(newViewProps.textAlign));
  }

  if (oldViewProps.editable != newViewProps.editable ||
      oldViewProps.readOnly != newViewProps.readOnly) {
    _textField.enabled = newViewProps.editable && !newViewProps.readOnly;
  }

  if (oldViewProps.keyboardAppearance != newViewProps.keyboardAppearance) {
    _textField.keyboardAppearance = DIUIKeyboardAppearanceFromString(
        RCTNSStringFromString(newViewProps.keyboardAppearance));
  }
  if (oldViewProps.clearButtonMode != newViewProps.clearButtonMode) {
    _textField.clearButtonMode = DIUITextFieldViewModeFromString(
        RCTNSStringFromString(newViewProps.clearButtonMode));
  }
  if (oldViewProps.clearTextOnFocus != newViewProps.clearTextOnFocus) {
    _textField.clearsOnBeginEditing = newViewProps.clearTextOnFocus;
  }
  if (oldViewProps.returnKeyType != newViewProps.returnKeyType) {
    _textField.returnKeyType = DIUIReturnKeyTypeFromString(
        RCTNSStringFromStringNilIfEmpty(newViewProps.returnKeyType)
            ?: @"default");
  }
  if (oldViewProps.enablesReturnKeyAutomatically !=
      newViewProps.enablesReturnKeyAutomatically) {
    _textField.enablesReturnKeyAutomatically =
        newViewProps.enablesReturnKeyAutomatically;
  }
  if (oldViewProps.blurOnSubmit != newViewProps.blurOnSubmit) {
    _blurOnSubmit = newViewProps.blurOnSubmit;
  }
  if (oldViewProps.inputAccessoryViewID != newViewProps.inputAccessoryViewID) {
    _inputAccessoryViewID =
        RCTNSStringFromStringNilIfEmpty(newViewProps.inputAccessoryViewID);
    if (_textField.isFirstResponder) {
      [_textField reloadInputViews];
    }
  }

  if (oldViewProps.accessibilityLabel != newViewProps.accessibilityLabel) {
    _textField.accessibilityLabel = RCTNSStringFromStringNilIfEmpty(
        newViewProps.accessibilityLabel);
  }
  if (oldViewProps.accessibilityHint != newViewProps.accessibilityHint) {
    _textField.accessibilityHint =
        RCTNSStringFromStringNilIfEmpty(newViewProps.accessibilityHint);
  }

  if (formatChanged) {
    [self applyText];
  }

  if (oldViewProps.autoFocus != newViewProps.autoFocus) {
    _autoFocus = newViewProps.autoFocus;
    if (_autoFocus) {
      [_textField becomeFirstResponder];
    }
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)updatePlaceholder:(NSString *)placeholder
                    color:(SharedColor)color
{
  if (placeholder == nil) {
    _textField.placeholder = nil;
    _textField.attributedPlaceholder = nil;
    return;
  }
  UIColor *uiColor = RCTUIColorFromSharedColor(color);
  if (uiColor != nil) {
    _textField.attributedPlaceholder = [[NSAttributedString alloc]
        initWithString:placeholder
            attributes:@{NSForegroundColorAttributeName : uiColor}];
  } else {
    _textField.placeholder = placeholder;
  }
}

- (void)applyFont
{
  CGFloat size = _fontSize;
  if (_allowFontScaling) {
    size = [[UIFontMetrics defaultMetrics] scaledValueForValue:size];
    if (_maxFontSizeMultiplier > 0) {
      size = MIN(size, _fontSize * _maxFontSizeMultiplier);
    }
  }

  UIFont *font;
  if (_fontFamily.length > 0) {
    font = [UIFont fontWithName:_fontFamily size:size]
        ?: [UIFont systemFontOfSize:size];
  } else {
    font = [UIFont monospacedDigitSystemFontOfSize:size weight:_fontWeight];
  }
  if (_fontItalic) {
    UIFontDescriptor *descriptor = [[font fontDescriptor]
        fontDescriptorWithSymbolicTraits:UIFontDescriptorTraitItalic];
    if (descriptor != nil) {
      font = [UIFont fontWithDescriptor:descriptor size:size];
    }
  }
  _textField.font = font;
}

- (void)traitCollectionDidChange:(UITraitCollection *)previousTraitCollection
{
  [super traitCollectionDidChange:previousTraitCollection];
  if (_allowFontScaling &&
      ![previousTraitCollection.preferredContentSizeCategory
          isEqualToString:self.traitCollection.preferredContentSizeCategory]) {
    [self applyFont];
  }
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];
  // Props are applied before the view is attached, so autoFocus may
  // need to be retried once the view is actually on screen.
  if (self.window != nil && _autoFocus && ![_textField isFirstResponder]) {
    [_textField becomeFirstResponder];
  }
}

#pragma mark - InputAccessoryView support

// RN's InputAccessoryView looks up these selectors to attach itself.
- (NSString *)inputAccessoryViewID
{
  return _inputAccessoryViewID;
}

- (void)setInputAccessoryView:(UIView *)view
{
  _textField.inputAccessoryView = view;
}

#pragma mark - Commands

- (void)handleCommand:(const NSString *)commandName args:(const NSArray *)args
{
  RCTDecimalInputViewHandleCommand(self, commandName, args);
}

- (void)focus
{
  [_textField becomeFirstResponder];
}

- (void)blur
{
  [_textField resignFirstResponder];
}

- (void)clear
{
  [_digits setString:@""];
  [self applyText];
  [self emitChange];
}

// UITextField's insertText: bypasses the delegate, so drive
// shouldChangeCharactersInRange directly. It always rejects the edit and
// manages the text itself, which makes this identical to the key path.
- (void)simulateType:(NSString *)text
{
  for (NSUInteger i = 0; i < text.length; i++) {
    NSString *character = [text substringWithRange:NSMakeRange(i, 1)];
    [self textField:_textField
        shouldChangeCharactersInRange:NSMakeRange(_textField.text.length, 0)
                    replacementString:character];
  }
}

- (void)simulateDeleteBackward
{
  NSUInteger length = _textField.text.length;
  if (length == 0) {
    return;
  }
  [self textField:_textField
      shouldChangeCharactersInRange:NSMakeRange(length - 1, 1)
                  replacementString:@""];
}

#pragma mark - Text management

- (void)applyText
{
  _textField.text =
      [DecimalInputFormatter formatDigits:_digits
                                precision:_precision
                        decimalSeparator:_decimalSeparator
                          groupSeparator:_groupSeparator
                                   prefix:_prefix
                                   suffix:_suffix];
  [self moveCaretToEnd];
}

- (void)moveCaretToEnd
{
  _pinningSelection = YES;
  UITextPosition *end = [_textField endOfDocument];
  _textField.selectedTextRange = [_textField textRangeFromPosition:end
                                                        toPosition:end];
  _pinningSelection = NO;
}

- (void)emitChange
{
  if (_eventEmitter == nullptr) {
    return;
  }
  double value = _digits.length > 0
      ? atof(_digits.UTF8String) / pow(10.0, (double)_precision)
      : 0.0;
  auto emitter =
      std::static_pointer_cast<DecimalInputViewEventEmitter const>(
          _eventEmitter);
  emitter->onChangeValue({
      .digits = std::string(_digits.UTF8String),
      .value = value,
  });
}

- (void)emitEventValueFor:
    (void (^)(DecimalInputViewEventEmitter const &))emit
{
  if (_eventEmitter == nullptr) {
    return;
  }
  auto emitter =
      std::static_pointer_cast<DecimalInputViewEventEmitter const>(
          _eventEmitter);
  emit(*emitter);
}

#pragma mark - UITextFieldDelegate

- (BOOL)textField:(UITextField *)textField
    shouldChangeCharactersInRange:(NSRange)range
                replacementString:(NSString *)string
{
  [self emitEventValueFor:^(DecimalInputViewEventEmitter const &emitter) {
    emitter.onKeyPress({
        .key = std::string(string.length > 0 ? string.UTF8String : "Backspace"),
    });
  }];

  if (string.length > 0) {
    // Insertion (keystroke or paste). The caret is pinned to the end,
    // so new digits always append to the raw digit string.
    NSString *incoming = [DecimalInputFormatter digitsOnly:string];
    if (_maxLength > 0 && (NSInteger)_digits.length >= _maxLength) {
      incoming = @"";
    } else if (_maxLength > 0 &&
               (NSInteger)(_digits.length + incoming.length) > _maxLength) {
      incoming = [incoming
          substringToIndex:(NSUInteger)(_maxLength - (NSInteger)_digits.length)];
    }
    [_digits appendString:incoming];
  } else {
    // Deletion: remove as many trailing digits as the deleted range
    // covers in the formatted text. Deleting a separator or affix
    // character (zero digits in range) removes the last digit instead.
    NSString *current = textField.text ?: @"";
    NSRange safe = NSIntersectionRange(range, NSMakeRange(0, current.length));
    NSUInteger deletedDigits = 0;
    for (NSUInteger i = safe.location; i < safe.location + safe.length; i++) {
      unichar c = [current characterAtIndex:i];
      if (c >= '0' && c <= '9') {
        deletedDigits++;
      }
    }
    if (deletedDigits == 0) {
      deletedDigits = 1;
    }
    while (deletedDigits > 0 && _digits.length > 0) {
      [_digits deleteCharactersInRange:NSMakeRange(_digits.length - 1, 1)];
      deletedDigits--;
    }
  }

  [_digits setString:[DecimalInputFormatter normalizeDigits:_digits]];
  [self applyText];
  [self emitChange];

  // The edit is always rejected: the text is managed natively in the
  // same run loop, so no unformatted intermediate frame can appear.
  return NO;
}

- (void)textFieldDidBeginEditing:(UITextField *)textField
{
  if (_eventEmitter != nullptr) {
    _eventEmitter->onFocus();
  }
}

- (void)textFieldDidEndEditing:(UITextField *)textField
{
  if (_eventEmitter != nullptr) {
    _eventEmitter->onBlur();
  }
  double value = _digits.length > 0
      ? atof(_digits.UTF8String) / pow(10.0, (double)_precision)
      : 0.0;
  [self emitEventValueFor:^(DecimalInputViewEventEmitter const &emitter) {
    emitter.onEndEditing({
        .digits = std::string(_digits.UTF8String),
        .value = value,
    });
  }];
}

- (BOOL)textFieldShouldReturn:(UITextField *)textField
{
  double value = _digits.length > 0
      ? atof(_digits.UTF8String) / pow(10.0, (double)_precision)
      : 0.0;
  [self emitEventValueFor:^(DecimalInputViewEventEmitter const &emitter) {
    emitter.onSubmitEditing({
        .digits = std::string(_digits.UTF8String),
        .value = value,
    });
  }];
  if (_blurOnSubmit) {
    [textField resignFirstResponder];
  }
  return YES;
}

- (BOOL)textFieldShouldClear:(UITextField *)textField
{
  [_digits setString:@""];
  [self applyText];
  [self emitChange];
  return NO;
}

- (void)textFieldDidChangeSelection:(UITextField *)textField
{
  if (_pinningSelection) {
    return;
  }
  UITextRange *selected = textField.selectedTextRange;
  UITextPosition *end = [textField endOfDocument];
  if (selected == nil || selected.end != end) {
    [self moveCaretToEnd];
  }
}

@end
