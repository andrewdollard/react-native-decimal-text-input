#import "DecimalInput.h"
#import "DecimalInputFormatter.h"

@implementation DecimalInput

- (NSString *)format:(NSString *)digits
           precision:(double)precision
   decimalSeparator:(NSString *)decimalSeparator
     groupSeparator:(NSString *)groupSeparator
             prefix:(NSString *)prefix
             suffix:(NSString *)suffix
{
  return [DecimalInputFormatter formatDigits:digits
                                   precision:(NSInteger)precision
                           decimalSeparator:decimalSeparator
                             groupSeparator:groupSeparator
                                      prefix:prefix
                                      suffix:suffix];
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeDecimalInputSpecJSI>(params);
}

+ (NSString *)moduleName
{
  return @"DecimalInput";
}

@end
