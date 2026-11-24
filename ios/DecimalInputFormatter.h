#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface DecimalInputFormatter : NSObject

/** Keeps digit characters only. */
+ (NSString *)digitsOnly:(NSString *)text;

/** Digits only, with leading zeros collapsed ("007" -> "7", "0" stays "0"). */
+ (NSString *)normalizeDigits:(NSString *)text;

/**
 * Formats a raw digit string (e.g. "123") as a decimal amount
 * (e.g. "1.23"). Returns an empty string when there are no digits.
 */
+ (NSString *)formatDigits:(NSString *)digits
                 precision:(NSInteger)precision
         decimalSeparator:(NSString *)decimalSeparator
           groupSeparator:(NSString *)groupSeparator
                    prefix:(NSString *)prefix
                    suffix:(NSString *)suffix;

@end

NS_ASSUME_NONNULL_END
