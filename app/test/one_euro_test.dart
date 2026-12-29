import 'package:flutter_test/flutter_test.dart';
import 'package:khatti/core/one_euro.dart';

void main() {
  test('الخط المستقيم بيفضل مستقيم بعد الفلترة', () {
    final fx = OneEuro();
    final fy = OneEuro();
    for (var i = 0; i < 60; i++) {
      final x = fx.filter(i * 2.0, i * 16);
      final y = fy.filter(50.0, i * 16);
      expect(y, closeTo(50.0, 0.001));
      if (i > 10) expect(x, greaterThan(0));
    }
  });

  test('الفلتر بيقلل اهتزاز صغير حوالين خط ثابت', () {
    final f = OneEuro();
    double spread = 0;
    for (var i = 0; i < 80; i++) {
      final wobble = i.isEven ? 2.0 : -2.0;
      final out = f.filter(100 + wobble, i * 16);
      if (i > 20) spread = spread > out - 100 ? spread : (out - 100).abs();
    }
    expect(spread, lessThan(2.0));
  });
}
