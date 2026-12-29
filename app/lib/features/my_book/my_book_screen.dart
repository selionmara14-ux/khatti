import 'package:flutter/material.dart';

import '../../core/page_store.dart';

/// كتابي: الصفحات المحفوظة على الجهاز، ومعاينة سريعة لكل واحدة.
class MyBookScreen extends StatefulWidget {
  const MyBookScreen({super.key, required this.store, this.filter = const {'minCutoff': 1.0, 'beta': 0.007}});

  final PageStore store;
  final Map<String, double> filter;

  @override
  State<MyBookScreen> createState() => _MyBookScreenState();
}

class _MyBookScreenState extends State<MyBookScreen> {
  late Future<List<WritingPage>> _pages = widget.store.loadAll();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFFBF6EC),
      appBar: AppBar(
        backgroundColor: const Color(0xFFFBF6EC),
        foregroundColor: const Color(0xFF5F4B7C),
        title: const Text('كتابي'),
      ),
      body: FutureBuilder<List<WritingPage>>(
        future: _pages,
        builder: (context, snapshot) {
          final pages = snapshot.data ?? const <WritingPage>[];
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (pages.isEmpty) {
            return const Center(child: Text('لسه مفيش صفحات.\nاكتب أول صفحة وارجع هنا.', textAlign: TextAlign.center));
          }
          return GridView.count(
            crossAxisCount: 2,
            padding: const EdgeInsets.all(16),
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            childAspectRatio: 0.75,
            children: [
              for (final page in pages)
                Card(
                  color: Colors.white,
                  child: Padding(
                    padding: const EdgeInsets.all(10),
                    child: Column(
                      children: [
                        Expanded(child: Center(child: Text('${page.strokes.length} خط'))),
                        TextButton(
                          onPressed: () async {
                            await widget.store.delete(page.id);
                            setState(() => _pages = widget.store.loadAll());
                          },
                          child: const Text('امسح'),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}
