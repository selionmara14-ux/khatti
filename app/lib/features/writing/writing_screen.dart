import 'package:flutter/material.dart';

import '../../core/one_euro.dart';
import '../../core/page_store.dart';
import '../../input/stroke_source.dart';

/// ورقة الكتابة: بترسم المنضّف على الشاشة، وبتحفظ الأصل زي ما هو.
class WritingScreen extends StatefulWidget {
  const WritingScreen({super.key, required this.store, this.filter = const {'minCutoff': 1.0, 'beta': 0.007}});

  final PageStore store;
  final Map<String, double> filter;

  @override
  State<WritingScreen> createState() => _WritingScreenState();
}

class _WritingScreenState extends State<WritingScreen> {
  final _source = TouchStrokeSource();
  final List<List<StrokePoint>> _strokes = [];
  List<StrokePoint> _current = [];
  Size _size = Size.zero;

  OneEuro? _fx;
  OneEuro? _fy;

  @override
  void initState() {
    super.initState();
    _source.start();
  }

  @override
  void dispose() {
    _source.stop();
    super.dispose();
  }

  void _begin(int pointerId, Offset local) {
    if (!_source.accept(pointerId)) return;
    _fx = OneEuro(minCutoff: widget.filter['minCutoff']!, beta: widget.filter['beta']!);
    _fy = OneEuro(minCutoff: widget.filter['minCutoff']!, beta: widget.filter['beta']!);
    _current = [StrokePoint(local.dx, local.dy, 0)];
    setState(() {});
  }

  void _move(int pointerId, Offset local) {
    _source.add(pointerId, local.dx, local.dy);
    final t = _current.isEmpty ? 0 : _current.last.t + 16;
    _current.add(StrokePoint(local.dx, local.dy, t));
    setState(() {});
  }

  void _end(int pointerId) {
    _source.end(pointerId);
    if (_current.isNotEmpty) _strokes.add(List.of(_current));
    _current = [];
    setState(() {});
  }

  List<List<Offset>> _render({required bool smooth}) {
    final out = <List<Offset>>[];
    for (final stroke in [..._strokes, if (_current.isNotEmpty) _current]) {
      if (!smooth) {
        out.add(stroke.map((p) => Offset(p.x, p.y)).toList());
        continue;
      }
      final fx = OneEuro(minCutoff: widget.filter['minCutoff']!, beta: widget.filter['beta']!);
      final fy = OneEuro(minCutoff: widget.filter['minCutoff']!, beta: widget.filter['beta']!);
      out.add(stroke.map((p) => Offset(fx.filter(p.x, p.t), fy.filter(p.y, p.t))).toList());
    }
    return out;
  }

  Future<void> _save() async {
    if (_strokes.isEmpty) return;
    final page = WritingPage(
      id: DateTime.now().millisecondsSinceEpoch.toString(),
      createdAt: DateTime.now(),
      width: _size.width,
      height: _size.height,
      strokes: _strokes.map(List<StrokePoint>.of).toList(),
      filter: widget.filter,
    );
    await widget.store.save(page);
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('اتحفظت في كتابي')));
    setState(_strokes.clear);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFFBF6EC),
      appBar: AppBar(
        backgroundColor: const Color(0xFFFBF6EC),
        foregroundColor: const Color(0xFF5F4B7C),
        title: const Text('اكتب'),
        actions: [
          IconButton(onPressed: _strokes.isEmpty ? null : () => setState(_strokes.removeLast), icon: const Icon(Icons.undo)),
          IconButton(onPressed: _save, icon: const Icon(Icons.save_outlined)),
        ],
      ),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: LayoutBuilder(
          builder: (context, constraints) {
            _size = constraints.biggest;
            return Listener(
              onPointerDown: (e) => _begin(e.pointer, e.localPosition),
              onPointerMove: (e) => _move(e.pointer, e.localPosition),
              onPointerUp: (e) => _end(e.pointer),
              onPointerCancel: (e) => _end(e.pointer),
              child: CustomPaint(
                painter: _PaperPainter(strokes: _render(smooth: true)),
                size: Size.infinite,
              ),
            );
          },
        ),
      ),
    );
  }
}

class _PaperPainter extends CustomPainter {
  _PaperPainter({required this.strokes});

  final List<List<Offset>> strokes;

  @override
  void paint(Canvas canvas, Size size) {
    final paper = Paint()..color = const Color(0xFFFFFDF8);
    canvas.drawRRect(RRect.fromRectAndRadius(Offset.zero & size, const Radius.circular(24)), paper);

    final rule = Paint()
      ..color = const Color(0xFFDFE8E4)
      ..strokeWidth = 1;
    for (double y = 44; y < size.height; y += 44) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), rule);
    }

    final ink = Paint()
      ..color = const Color(0xFF2F6B4F)
      ..strokeWidth = 3.2
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    for (final stroke in strokes) {
      if (stroke.isEmpty) continue;
      final path = Path()..moveTo(stroke.first.dx, stroke.first.dy);
      for (final point in stroke.skip(1)) {
        path.lineTo(point.dx, point.dy);
      }
      canvas.drawPath(path, ink);
    }
  }

  @override
  bool shouldRepaint(covariant _PaperPainter old) => true;
}
