import 'dart:async';

/// نقطة واحدة على الورقة: مكان + وقت بالملي ثانية من بداية الخط.
class StrokePoint {
  const StrokePoint(this.x, this.y, this.t);

  final double x;
  final double y;
  final int t;

  Map<String, dynamic> toJson() => {'x': x, 'y': y, 't': t};

  static StrokePoint fromJson(Map<String, dynamic> json) => StrokePoint(
        (json['x'] as num).toDouble(),
        (json['y'] as num).toDouble(),
        (json['t'] as num).toInt(),
      );
}

/// مصدر النقاط: الإصبع أو القلم على الشاشة النهارده، والجهاز بكرة.
/// التطبيق اللي بيستهلك النقاط مش لازم يعرف هي جاية منين.
abstract class StrokeSource {
  Stream<StrokePoint> get points;

  Future<void> start();

  Future<void> stop();
}

/// مصدر الشاشة: بيستقبل أحداث المؤشر من الويدجت ويحوّلها لنقاط.
class TouchStrokeSource implements StrokeSource {
  TouchStrokeSource();

  final _controller = StreamController<StrokePoint>.broadcast();
  int? _activePointer;
  final Map<int, int> _startedAt = {};
  final Stopwatch _clock = Stopwatch();

  @override
  Stream<StrokePoint> get points => _controller.stream;

  /// أول لمسة بس هي اللي بترسم، والباقي بيتجاهل (كف الإيد).
  bool accept(int pointerId) {
    if (_activePointer != null && _activePointer != pointerId) return false;
    if (_activePointer == null) {
      _activePointer = pointerId;
      if (!_clock.isRunning) _clock.start();
      _startedAt[pointerId] = _clock.elapsedMilliseconds;
    }
    return true;
  }

  void add(int pointerId, double x, double y) {
    if (_activePointer != pointerId) return;
    final started = _startedAt[pointerId] ?? _clock.elapsedMilliseconds;
    _controller.add(StrokePoint(x, y, _clock.elapsedMilliseconds - started));
  }

  void end(int pointerId) {
    if (_activePointer != pointerId) return;
    _activePointer = null;
    _startedAt.remove(pointerId);
  }

  @override
  Future<void> start() async {
    if (_controller.isClosed) return;
    _clock
      ..reset()
      ..start();
  }

  @override
  Future<void> stop() async {
    _clock.stop();
    await _controller.close();
  }
}
