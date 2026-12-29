import 'dart:io';

import 'package:flutter/material.dart';

import 'core/page_store.dart';
import 'features/my_book/my_book_screen.dart';
import 'features/settings/settings_screen.dart';
import 'features/writing/writing_screen.dart';

void main() {
  runApp(const KhattiApp());
}

class KhattiApp extends StatelessWidget {
  const KhattiApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'خَطّي',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        scaffoldBackgroundColor: const Color(0xFFFBF6EC),
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF5F4B7C)),
        fontFamily: 'Tajawal',
      ),
      builder: (context, child) => Directionality(textDirection: TextDirection.rtl, child: child!),
      home: const HomeScreen(),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late final PageStore _store = PageStore(Directory('${Directory.systemTemp.path}/khatti'));
  Map<String, double> _filter = const {'minCutoff': 1.0, 'beta': 0.007};

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text('خَطّي', textAlign: TextAlign.center, style: TextStyle(fontSize: 64, color: Color(0xFF5F4B7C))),
            const SizedBox(height: 8),
            const Text('اكتب بإيدك… وشوف خطك نضيف', textAlign: TextAlign.center, style: TextStyle(fontSize: 18, color: Color(0xFF7A6C8C))),
            const SizedBox(height: 40),
            FilledButton(
              style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(120), backgroundColor: const Color(0xFFE6F1EA), foregroundColor: const Color(0xFF2F6B4F)),
              onPressed: () => Navigator.of(context).push(MaterialPageRoute(
                builder: (_) => WritingScreen(store: _store, filter: _filter),
              )),
              child: const Text('اكتب', style: TextStyle(fontSize: 30, fontWeight: FontWeight.bold)),
            ),
            const SizedBox(height: 16),
            Row(children: [
              Expanded(
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(64)),
                  onPressed: () => Navigator.of(context).push(MaterialPageRoute(
                    builder: (_) => MyBookScreen(store: _store, filter: _filter),
                  )),
                  child: const Text('كتابي'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: OutlinedButton(
                  style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(64)),
                  onPressed: () async {
                    final result = await Navigator.of(context).push<Map<String, double>>(MaterialPageRoute(
                      builder: (_) => SettingsScreen(filter: _filter),
                    ));
                    if (result != null) setState(() => _filter = result);
                  },
                  child: const Text('الإعدادات'),
                ),
              ),
            ]),
          ],
        ),
      ),
    );
  }
}
