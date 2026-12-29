import 'package:flutter/material.dart';

/// إعدادات الفلتر: الشدة والاستجابة. القيم بترجع للشاشة اللي فتحت الإعدادات.
class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key, required this.filter});

  final Map<String, double> filter;

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late double _minCutoff = widget.filter['minCutoff'] ?? 1.0;
  late double _beta = widget.filter['beta'] ?? 0.007;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFFBF6EC),
      appBar: AppBar(
        backgroundColor: const Color(0xFFFBF6EC),
        foregroundColor: const Color(0xFF5F4B7C),
        title: const Text('الإعدادات'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop({'minCutoff': _minCutoff, 'beta': _beta}),
            child: const Text('تم'),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text('قوة التنعيم ${_minCutoff.toStringAsFixed(1)}'),
          Slider(
            value: _minCutoff,
            min: 0.3,
            max: 3,
            divisions: 27,
            label: _minCutoff.toStringAsFixed(1),
            onChanged: (v) => setState(() => _minCutoff = v),
          ),
          const SizedBox(height: 16),
          Text('سرعة الاستجابة ${_beta.toStringAsFixed(3)}'),
          Slider(
            value: _beta,
            min: 0.001,
            max: 0.05,
            divisions: 49,
            label: _beta.toStringAsFixed(3),
            onChanged: (v) => setState(() => _beta = v),
          ),
          const SizedBox(height: 24),
          const Text('الصفحات والبيانات كلها على الجهاز. مفيش حاجة بتطلع على النت.'),
        ],
      ),
    );
  }
}
