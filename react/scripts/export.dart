// Run from react/ after flutter pub get in the Flutter project.
import 'dart:convert';
import 'dart:io';
import 'package:emsile_flutter/data/catalog_models.dart';
import 'package:emsile_flutter/data/muttaride_generator.dart';
import 'package:emsile_flutter/data/models.dart';

void main() {
  final source = File('../assets/data/verbs/nasara.json').readAsStringSync();
  final verb = VerbEntry.fromJson(jsonDecode(source));
  final forms = MuttarideGenerator.fromVerbEntry(verb);
  final data = {
    'verb': verb.meta.id,
    'fields': {for (final field in IbareField.values) field.key: field.label},
    'categories': [
      for (final category in FormCategory.values)
        {'id': category.name, 'title': category.label, 'noun': category.isNoun},
    ],
    'forms': [
      for (final form in forms)
        {
          'category': form.category.name,
          'voice': form.voice.name,
          'person': form.person.name,
          'gender': form.gender.name,
          'number': form.number.name,
          'label': form.pronounLabel,
          'arabic': form.arabic,
          'meaning': form.meaning,
          'broken': form.isBrokenPlural,
        },
    ],
  };
  File('forms.json').writeAsStringSync(
    const JsonEncoder.withIndent('  ').convert(data) + '\n',
  );
}
