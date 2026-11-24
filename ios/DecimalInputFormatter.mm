#import "DecimalInputFormatter.h"

@implementation DecimalInputFormatter

+ (NSString *)digitsOnly:(NSString *)text
{
  NSMutableString *clean = [NSMutableString stringWithCapacity:text.length];
  for (NSUInteger i = 0; i < text.length; i++) {
    unichar c = [text characterAtIndex:i];
    if (c >= '0' && c <= '9') {
      [clean appendString:[NSString stringWithCharacters:&c length:1]];
    }
  }
  return clean;
}

+ (NSString *)normalizeDigits:(NSString *)text
{
  NSMutableString *clean = [[self digitsOnly:text] mutableCopy];
  while (clean.length > 1 && [clean characterAtIndex:0] == '0') {
    [clean deleteCharactersInRange:NSMakeRange(0, 1)];
  }
  return clean;
}

+ (NSString *)formatDigits:(NSString *)digits
                 precision:(NSInteger)precision
         decimalSeparator:(NSString *)decimalSeparator
           groupSeparator:(NSString *)groupSeparator
                    prefix:(NSString *)prefix
                    suffix:(NSString *)suffix
{
  NSMutableString *clean = [[self normalizeDigits:digits] mutableCopy];
  if (clean.length == 0) {
    return @"";
  }

  NSInteger prec = MAX(0, precision);
  while ((NSInteger)clean.length <= prec) {
    [clean insertString:@"0" atIndex:0];
  }

  NSString *integerPart = clean;
  NSString *fractionPart = @"";
  if (prec > 0) {
    integerPart = [clean substringToIndex:clean.length - (NSUInteger)prec];
    fractionPart = [clean substringFromIndex:clean.length - (NSUInteger)prec];
  }

  NSMutableString *grouped =
      [NSMutableString stringWithCapacity:integerPart.length * 2];
  NSUInteger emitted = 0;
  for (NSInteger i = (NSInteger)integerPart.length - 1; i >= 0; i--) {
    if (emitted > 0 && emitted % 3 == 0 && groupSeparator.length > 0) {
      [grouped insertString:groupSeparator atIndex:0];
    }
    unichar c = [integerPart characterAtIndex:(NSUInteger)i];
    [grouped insertString:[NSString stringWithCharacters:&c length:1]
                  atIndex:0];
    emitted++;
  }

  NSMutableString *result = [NSMutableString string];
  [result appendString:prefix];
  [result appendString:grouped];
  if (prec > 0) {
    [result appendString:decimalSeparator];
    [result appendString:fractionPart];
  }
  [result appendString:suffix];
  return result;
}

@end
