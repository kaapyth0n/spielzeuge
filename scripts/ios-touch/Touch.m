// Touches the iOS Simulator with several fingers and exact timing. Driven by touch.py.
// XCTest can only tap with one finger through its public API, so this uses the
// classes behind it. They are private: fine for a test bench, never for an app.
#import <XCTest/XCTest.h>
@interface NSObject (Hidden)
- (instancetype)initForTouchAtPoint:(CGPoint)p offset:(double)o;
- (void)moveToPoint:(CGPoint)p atOffset:(double)o;
- (void)liftUpAtOffset:(double)o;
- (instancetype)initWithName:(NSString *)n interfaceOrientation:(NSInteger)o;
- (void)addPointerEventPath:(id)p;
- (BOOL)synthesizeWithError:(NSError **)e;
@end
@interface Touch : XCTestCase @end
@implementation Touch
// Reads next.json again and again. One list per finger press: [[seconds, x, y], …], in portrait points.
// The last entry lifts the finger. An empty file `[]` ends the run.
- (void)testTouches {
  self.continueAfterFailure = YES;
  NSString *dir = NSProcessInfo.processInfo.environment[@"TOUCH_DIR"], *next = [dir stringByAppendingString:@"/next.json"];
  [@"ready" writeToFile:[dir stringByAppendingString:@"/ready"] atomically:YES encoding:NSUTF8StringEncoding error:nil];
  NSDate *end = [NSDate dateWithTimeIntervalSinceNow:2400];
  while (end.timeIntervalSinceNow > 0) {
    NSData *data = [NSData dataWithContentsOfFile:next];
    if (!data) { [NSThread sleepForTimeInterval:0.1]; continue; }
    [NSFileManager.defaultManager removeItemAtPath:next error:nil];
    NSArray *touches = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
    if (!touches.count) break;
    id record = [[NSClassFromString(@"XCSynthesizedEventRecord") alloc] initWithName:@"touch" interfaceOrientation:1];
    for (NSArray *touch in touches) {
      NSArray *a = touch[0];
      id path = [[NSClassFromString(@"XCPointerEventPath") alloc] initForTouchAtPoint:CGPointMake([a[1] doubleValue], [a[2] doubleValue]) offset:[a[0] doubleValue]];
      for (NSUInteger i = 1; i < touch.count; i++) [path moveToPoint:CGPointMake([touch[i][1] doubleValue], [touch[i][2] doubleValue]) atOffset:[touch[i][0] doubleValue]];
      [path liftUpAtOffset:[touch.lastObject[0] doubleValue]];
      [record addPointerEventPath:path];
    }
    NSError *problem = nil;
    BOOL ok = [record synthesizeWithError:&problem];
    [[NSString stringWithFormat:@"%d %@", ok, problem] writeToFile:[dir stringByAppendingString:@"/done"] atomically:YES encoding:NSUTF8StringEncoding error:nil];
  }
}
@end
