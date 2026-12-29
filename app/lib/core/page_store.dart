import 'dart:convert';
import 'dart:io';

import '../input/stroke_source.dart';

/// صفحة محفوظة: الأصل دايمًا محفوظ، والمنضّف بيتحسب وقت العرض.
class WritingPage {
  WritingPage({
    required this.id,
    required this.createdAt,
    required this.width,
    required this.height,
    required this.strokes,
    this.filter = const {'minCutoff': 1.0, 'beta': 0.007},
  });

  final String id;
  final DateTime createdAt;
  final double width;
  final double height;
  final List<List<StrokePoint>> strokes;
  final Map<String, double> filter;

  Map<String, dynamic> toJson() => {
        'id': id,
        'createdAt': createdAt.toIso8601String(),
        'source': 'touch',
        'size': {'w': width, 'h': height},
        'filter': filter,
        'strokes': strokes
            .map((s) => {'points': s.map((p) => p.toJson()).toList()})
            .toList(),
      };

  static WritingPage fromJson(Map<String, dynamic> json) {
    final size = (json['size'] as Map).cast<String, dynamic>();
    final raw = (json['strokes'] as List).cast<Map>();
    return WritingPage(
      id: json['id'] as String,
      createdAt: DateTime.parse(json['createdAt'] as String),
      width: (size['w'] as num).toDouble(),
      height: (size['h'] as num).toDouble(),
      strokes: raw
          .map((s) => ((s['points'] as List).cast<Map>())
              .map((p) => StrokePoint.fromJson(p.cast<String, dynamic>()))
              .toList())
          .toList(),
      filter: (json['filter'] as Map).map((k, v) => MapEntry(k as String, (v as num).toDouble())),
    );
  }
}

/// تخزين محلي على الجهاز بس: ملف JSON لكل صفحة، ومفيش أي شبكة.
class PageStore {
  PageStore(this.directory);

  final Directory directory;

  File _fileFor(String id) => File('${directory.path}/$id.json');

  Future<List<WritingPage>> loadAll() async {
    if (!await directory.exists()) return [];
    final pages = <WritingPage>[];
    await for (final entity in directory.list()) {
      if (entity is! File || !entity.path.endsWith('.json')) continue;
      try {
        final json = jsonDecode(await entity.readAsString()) as Map<String, dynamic>;
        pages.add(WritingPage.fromJson(json));
      } catch (_) {
        continue;
      }
    }
    pages.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    return pages;
  }

  Future<void> save(WritingPage page) async {
    await directory.create(recursive: true);
    await _fileFor(page.id).writeAsString(jsonEncode(page.toJson()));
  }

  Future<void> delete(String id) async {
    final file = _fileFor(id);
    if (await file.exists()) await file.delete();
  }
}
