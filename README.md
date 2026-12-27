# Emsile

Mobil öncelikli Arapça sarf çalışma uygulaması.

🌐 **Canlı Demo (Web):** [karaketir16.github.io/Emsile](https://karaketir16.github.io/Emsile/)

## Web uygulaması

React ve Next.js sürümü `react/` dizininde. [Altı babı karşılaştırabilir](https://karaketir16.github.io/Emsile/#bablar), örnek fiillerin çekimlerini çalışabilir ve ibare okuyucuda Arapça kelime, kök veya Türkçe anlam arayabilirsiniz. İlerleme, tekrar tarihleri ve yer imleri tarayıcıda saklanır.

Çoktan seçmeli sorularla başlayan [aralıklı tekrar](https://karaketir16.github.io/Emsile/#pratik/aralikli) planı, doğru yanıtlarla 1, 3, 7, 14 ve 30 günlük aralıklarla ilerler. Yanlış cevaplanan çekimler ertesi gün yeniden sorulur.

Node.js 24 ile proje kökünden çalıştırın.

```bash
cd react
npm ci
npm run dev
```

[Geliştirme sunucusu](http://localhost:3000/Emsile/) açıldıktan sonra uygulamayı kullanabilirsiniz. Statik sürüm için `npm run build`, yerel Chrome testleri için `npm test` ve [statik önizleme](http://127.0.0.1:4173/Emsile/) için `npm run preview` kullanın.

GitHub Pages iş akışı içerik doğrulaması, derleme ve tarayıcı testleri geçince `react/out` dizinini yayımlar. Pasajlar ve arama dizini derleme sırasında ortak JSON kaynaklarından hazırlanır. Çekim motoru güncellenirse kökte `flutter pub get` çalıştırdıktan sonra `react/` dizininden `dart scripts/export.dart` ile `forms.json` dosyasını yenileyin.

## Flutter ekran görüntüleri

Uygulamanın temel öğrenme ve alıştırma akışları:

<p align="center">
  <img src="docs/screenshots/01-home-mobile.png" width="31%" alt="Ana sayfa" />
  <img src="docs/screenshots/02-lesson-mobile.png" width="31%" alt="Fiil-i Mâzi ders açıklaması" />
  <img src="docs/screenshots/03-conjugation-mobile.png" width="31%" alt="Fiil çekim tablosu" />
</p>

<p align="center">
  <img src="docs/screenshots/04-pronouns-mobile.png" width="31%" alt="Şahıs zamirleri tablosu" />
  <img src="docs/screenshots/05-matching-mobile.png" width="31%" alt="Emsile-i Muhtelife eşleştirme alıştırması" />
  <img src="docs/screenshots/06-table-fill-mobile.png" width="31%" alt="Çekim tablosunu doldurma alıştırması" />
</p>

## Özellikler

- Muhtelife, Muttaride ve Şahıs Zamirleri dersleri
- Fiil, isim, masdar ve taaccüb kategorileri için çekim tabloları
- Ayrı ve bitişik zamir tabloları
- Filtrelenebilir çoktan seçmeli pratik
- Fiil ve isim tabloları için sürükle-bırak “Tabloyu Doldur” alıştırması
- Eşleştirme alıştırması (matching practice) modu
- Malum/meçhul, şahıs, sayı, cinsiyet ve kırık çoğul desteği

## Veri

Uygulama yerel JSON verisini kullanır:

```text
assets/data/catalog.json
assets/data/verbs/nasara.json
```

Flutter uygulamasında `نصر` fiilinin düzenli çekimleri çalışma anında `MuttarideGenerator` tarafından üretilir.

## Flutter uygulamasını çalıştırma

```bash
flutter pub get
flutter run -d chrome
```

Farklı bir tarayıcı kullanmak için:

```bash
flutter run -d web-server
```

Terminalde gösterilen yerel adresi istediğiniz tarayıcıda açabilirsiniz.

## Flutter ve içerik kontrolleri

```bash
dart format lib test
flutter analyze
flutter test
flutter build web
npm run validate-seed
npm run visual-check
```

## Belgeler

- [Belge dizini](docs/README.md)
- [Uygulama denetim raporu](docs/audit-report.md)
- [Tasarım dokümanı](docs/design-document.md)
- [Düşük seviye tasarım](docs/low-level-design.md)
- [Test stratejisi](docs/testing.md)
- [Geliştirme checklist'i](docs/checklist.md)
- [Ölçeklenme planı](docs/scaling-plan.md)

## Atıf

İçerik hazırlanırken Zafer ESEN'in Emsile Ders Notu'ndan faydalanılmıştır:
[Arapça Diyarı](https://arapcadiyari.blogspot.com)

[Habbazzade'nin Arapça derslerinden](https://x.com/habbazzade)
faydalanılmıştır.
