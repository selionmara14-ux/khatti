import 'dart:math';

/// مرشّح تمرير منخفض بسيط: بيقرّب القيمة الجديدة من اللي قبلها بنسبة [alpha].
class _LowPass {
  double? _y;

  double filter(double x, double a) => _y = _y == null ? x : a * x + (1 - a) * _y!;
}

/// فلتر One Euro: تنعيم قوي مع الإيد البطيئة، وتأخير أقل مع الحركة السريعة.
///
/// [minCutoff] يتحكم في قوة التنعيم وقت السكون، و[beta] في مقدار فتح الفلتر
/// لما السرعة تزيد. كل محور (x و y) بيحتاج نسخة لوحده.
class OneEuro {
  OneEuro({this.minCutoff = 1.0, this.beta = 0.007, this.dCutoff = 1.0});

  final double minCutoff;
  final double beta;
  final double dCutoff;

  final _x = _LowPass();
  final _dx = _LowPass();
  double? _prev;
  int? _prevMs;

  double _alpha(double cutoff, double dt) => 1 / (1 + (1 / (2 * pi * cutoff)) / dt);

  double filter(double x, int ms) {
    final dt = _prevMs == null ? 1 / 60 : max((ms - _prevMs!) / 1000, 0.001);
    final d = _prev == null ? 0.0 : (x - _prev!) / dt;
    _prev = x;
    _prevMs = ms;

    final speed = _dx.filter(d, _alpha(dCutoff, dt)).abs();
    return _x.filter(x, _alpha(minCutoff + beta * speed, dt));
  }
}
