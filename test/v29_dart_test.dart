import 'dart:convert';
import 'dart:io';

import 'package:emsile_flutter/data/catalog_models.dart';
import 'package:emsile_flutter/data/models.dart';
import 'package:emsile_flutter/data/muttaride_generator.dart';
import 'package:emsile_flutter/features/lessons/lessons_screen.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

Map<String, dynamic> _read(String path) =>
    jsonDecode(File(path).readAsStringSync()) as Map<String, dynamic>;

void main() {
  final forms = MuttarideGenerator.fromVerbEntry(
    VerbEntry.fromJson(_read('assets/data/verbs/nasara.json')),
  );

  test('Taaccub meanings agree with the person and the export', () {
    final exported = _read('react/forms.json')['forms'] as List<dynamic>;
    const endings = {
      'O': 'etti',
      'İkisi': 'etti',
      'Onlar': 'ettiler',
      'Sen': 'ettin',
      'İkiniz': 'ettiniz',
      'Siz': 'ettiniz',
      'Ben': 'ettim',
      'Biz': 'ettik',
    };
    for (final (category, emphasis) in [
      (FormCategory.fiilTaaccubEvvel, 'ne çok'),
      (FormCategory.fiilTaaccubSani, 'ne kadar da çok'),
    ]) {
      final series = forms.where((f) => f.category == category).toList();
      final rows = exported.where((f) => f['category'] == category.name);
      expect(series, hasLength(14));
      expect(rows, hasLength(14));
      for (final (i, form) in series.indexed) {
        final subject = form.number == FormNumber.dual
            ? (form.person == FormPerson.third ? 'İkisi' : 'İkiniz')
            : form.pronounLabel.split(' ').first;
        expect(form.meaning, '$subject $emphasis yardım ${endings[subject]}!');
        expect(rows.elementAt(i)['meaning'], form.meaning);
        expect(rows.elementAt(i)['arabic'], form.arabic);
      }
    }
  });

  test('Seed keeps gender separate from Turkish meanings', () {
    final seed = _read('assets/data/emsile_seed.json')['forms'] as List<dynamic>;
    expect(seed, hasLength(56));
    for (final row in seed) {
      final form = ConjugationForm.fromJson(row as Map<String, dynamic>);
      expect(form.meaning, isNot(matches(RegExp('erkek|kadın'))));
      if (form.voice == Voice.mechul && form.person == FormPerson.second) {
        final recipient = switch (form.number) {
          FormNumber.singular => 'Sana',
          FormNumber.dual => 'İkinize',
          FormNumber.plural => 'Size',
        };
        expect(form.meaning, startsWith('$recipient yardım '));
      }
    }
  });

  const examples = {
    FormCategory.nefyIstikbal: [
      'yardım etmez',
      'yardım etmiyor',
      'yardım etmesin',
    ],
    FormCategory.cahdMustagrak: ['تَرْمِينَ', 'لَمَّا تَرْمِ', 'nûn-i nisve'],
    FormCategory.emrHazir: ['aslî harekesi', 'اِضْرِبُوا', 'اُنْصُرِي'],
    FormCategory.ismZamanMekan: ['kesralıysa', 'مَفْعِلٌ', 'مَنْصَرٌ'],
    FormCategory.ismTasgir: ['med harfi', 'سُفَيْرِجٌ', 'ek alıştırma'],
  };
  for (final entry in examples.entries) {
    testWidgets('Lesson examples for ${entry.key.name}', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: LessonDetailScreen(
            lesson: Lesson(
              order: 2,
              title: entry.key.label,
              summary: '',
              rule: '',
              relatedCategory: entry.key,
            ),
            data: AppData(
              lessons: const [],
              pronouns: const [],
              muhtelifeEntries: const [],
              forms: forms,
              practiceQuestions: const [],
            ),
          ),
        ),
      );
      for (final example in entry.value) {
        expect(find.textContaining(example), findsWidgets);
      }
    });
  }
}
