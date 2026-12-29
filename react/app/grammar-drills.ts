export type IrabDrill = {
  passage: number;
  token: string;
  prompt: string;
  choices: [string, string, string];
  explanation: string;
};
export type TerkipDrill = {
  passage: number;
  phrase: string;
  prompt: string;
  explanation: string;
};

// Doğru cevap daima ilk sırada. Arayüz seçenekleri gösterirken karıştırır.
export const irabDrills: IrabDrill[] = [
  {
    passage: 1,
    token: "p1_t3",
    prompt: "الرَّحْمٰنِ neden mecrûrdur?",
    choices: [
      "Allah lafzının sıfatıdır",
      "İsim kelimesinin muzafun ileyhidir",
      "Başındaki harf-i cerle mecrûrdur",
    ],
    explanation: "Sıfat, nitelediği اللّٰهِ lafzına cerde uyar.",
  },
  {
    passage: 2,
    token: "p2_t7",
    prompt: "بَابًا sayının ardından hangi görevi üstlenir?",
    choices: ["Temyiz", "Hâl", "Mef‘ûlün bih"],
    explanation:
      "Otuz beşin neyi saydığını açıklar. Bu sayının temyizi tekil ve mansubdur.",
  },
  {
    passage: 3,
    token: "p3_t10",
    prompt: "يَكُونَ fiilini hangi edat nasbeder?",
    choices: ["أَنْ", "فِي", "وَ"],
    explanation:
      "Masdar edatı أَنْ kendisinden sonraki muzâriyi fetha ile nasbeder.",
  },
  {
    passage: 4,
    token: "p4_t11",
    prompt: "عَمْرًا neden mansubdur?",
    choices: [
      "Yardım fiilinin mef‘ûlüdür",
      "Yardım edenin hâlidir",
      "Fiilin masdarıdır",
    ],
    explanation:
      "نَصَرَ doğrudan mef‘ûl alır. Yardım eden Zeyd, yardım gören Amr’dır.",
  },
  {
    passage: 5,
    token: "p5_t15",
    prompt: "وَمَكْسُورًا hangi kelimeye atfedilerek mansub olmuştur?",
    choices: ["مَفْتُوحًا", "الْمَاضِي", "عَيْنُ"],
    explanation:
      "Mâzinin ve muzârinin harekesini bildiren iki haber nasbda ortaktır.",
  },
  {
    passage: 6,
    token: "p6_t6",
    prompt: "قَدْ sonrasındaki يَكُونُ neden merfûdur?",
    choices: [
      "Önünde nâsıb veya câzim yoktur",
      "قَدْ muzâriyi refeder",
      "Haberinden önce geldiği için merfûdur",
    ],
    explanation:
      "قَدْ burada ihtimal bildirir. Muzârinin sonundaki zamme korunur.",
  },
  {
    passage: 7,
    token: "p7_t23",
    prompt: "لَامُهُ ref bakımından hangi kelimeye uyar?",
    choices: ["عَيْنُ", "فِعْلِهِ", "وَاحِدًا"],
    explanation:
      "أَوْ iki kök harfini birbirine bağlar. İkincisi de يَكُونَ fiilinin ismine atıfla merfûdur.",
  },
  {
    passage: 8,
    token: "p8_t12",
    prompt: "الْبَابَ kelimesini hangi fiil nasbeder?",
    choices: ["فَتَحَ", "ذَهَبَ", "يَكُونُ"],
    explanation: "Açılan şey kapıdır. Açma fiili bu ismi mef‘ûl olarak alır.",
  },
  {
    passage: 9,
    token: "p9_t11",
    prompt: "عَيْنُ hangi görevle merfûdur?",
    choices: [
      "يَكُونَ fiilinin ismi",
      "يَكُونَ fiilinin haberi",
      "عَلِمَ fiilinin fâili",
    ],
    explanation:
      "Nâkıs fiil ismini refeder. Kesreli olduğu bildirilen unsur orta kök harfidir.",
  },
  {
    passage: 10,
    token: "p10_t18",
    prompt: "وَجِلَ sonrasındaki زَيْدٌ hangi görevde bulunur?",
    choices: ["Fâil", "Nâib-i fâil", "Mef‘ûlün bih"],
    explanation:
      "Korkan kişi Zeyd’dir. Mâlum ve lâzım olan وَجِلَ fiilinin fâili merfûdur.",
  },
  {
    passage: 11,
    token: "p11_t21",
    prompt: "إِلَّا sonrasındaki لَازِمًا neden mansubdur?",
    choices: [
      "Nâkıs fiilin haberidir",
      "Nâkıs fiilin ismidir",
      "Olumsuzluk edatının ismidir",
    ],
    explanation:
      "لَا … إِلَّا anlamı sınırlar. يَكُونُ kendi haberini nasbetmeye devam eder.",
  },
  {
    passage: 12,
    token: "p12_t3",
    prompt: "زَيْدٌ kelimesinin ref alâmeti nedir?",
    choices: ["Zamme", "Elif", "Vav"],
    explanation:
      "حَسُنَ fiilinin fâili tekil bir isimdir. Ref alâmeti sonundaki zammedir.",
  },
  {
    passage: 13,
    token: "p13_t12",
    prompt: "فِعْلِهِ içindeki فِعْلِ neden mecrûrdur?",
    choices: [
      "عَيْنُ kelimesinin muzafun ileyhidir",
      "Bitişik zamirin sıfatıdır",
      "فِي harfinin mecrûrudur",
    ],
    explanation:
      "فِعْلِ önceki ismi tamamlar ve kendisi de sondaki zamire muzaftır.",
  },
  {
    passage: 14,
    token: "p14_t14",
    prompt: "فَاضِلًا hangi görevle mansubdur?",
    choices: ["İkinci mef‘ûl", "Birinci mef‘ûl", "Mef‘ûl-i mutlak"],
    explanation:
      "Sanmak anlamındaki حَسِبَ iki mef‘ûl alır. İkincisi Amr hakkında verilen hükmü bildirir.",
  },
  {
    passage: 15,
    token: "p15_t1",
    prompt: "On iki sayısındaki اثْنَا hangi alâmetle merfûdur?",
    choices: ["Elif", "Zamme", "Vav"],
    explanation:
      "On ikinin ilk parçası tesniye gibi i‘rab edilir. Mübteda konumunda elif alır.",
  },
  {
    passage: 16,
    token: "p16_t16",
    prompt: "أَحْرُفٍ neden kesra almıştır?",
    choices: [
      "Dört sayısının muzafun ileyhidir",
      "عَلَى harfinin doğrudan mecrûrudur",
      "Sayının sıfatıdır",
    ],
    explanation:
      "Üçten ona kadar sayılarda sayılan isim çoğul ve mecrûr gelir.",
  },
  {
    passage: 17,
    token: "p17_t11",
    prompt: "أَكْرَمَ sonrasındaki زَيْدٌ neyi bildirir?",
    choices: [
      "İkram eden fâili",
      "İkram gören mef‘ûlü",
      "Fiilin yerine geçen masdarı",
    ],
    explanation: "İkramı Zeyd yapar. Merfû fâilden sonra mansub mef‘ûl gelir.",
  },
  {
    passage: 18,
    token: "p18_t19",
    prompt: "وَاحِدٍ cerde hangi isme uyar?",
    choices: ["حَرْفٍ", "أَحْرُفٍ", "جِنْسِ"],
    explanation:
      "Bir tek harf eklendiği anlatılır. Sıfat, hemen önündeki tekil isme uyar.",
  },
  {
    passage: 19,
    token: "p19_t26",
    prompt: "Son örnekte الْبَابَ hangi görevde kullanılmıştır?",
    choices: ["Mef‘ûlün bih", "Fâil", "Muzafun ileyh"],
    explanation:
      "غَلَّقَ fiilinin bildirdiği kapatma işi kapı üzerinde gerçekleşir.",
  },
  {
    passage: 20,
    token: "p20_t24",
    prompt: "الْفَاءِ hangi kelimeye izafetle mecrûrdur?",
    choices: ["بَيْنَ", "زِيَادَةِ", "أَرْبَعَةِ"],
    explanation:
      "Yer bildiren بَيْنَ kendisinden sonraki ilk harf adına muzaftır.",
  },
  {
    passage: 21,
    token: "p21_t20",
    prompt: "قَاتَلَهُمُ içindeki çoğul zamiri hangi konumdadır?",
    choices: [
      "Mahallen mansub mef‘ûl",
      "Mahallen merfû fâil",
      "Mahallen mecrûr muzafun ileyh",
    ],
    explanation:
      "Fiile bitişen zamir işten etkilenenleri gösterir. Fâil ardından gelen Allah lafzıdır.",
  },
  {
    passage: 22,
    token: "p22_t7",
    prompt: "حَرْفَانِ neden merfûdur?",
    choices: [
      "Meçhul fiilin nâib-i fâilidir",
      "Mâlum fiilin fâilidir",
      "Tür adının sıfatıdır",
    ],
    explanation:
      "زِيدَ meçhuldür. Eklenen iki harf nâib-i fâil olarak elifle refedilir.",
  },
  {
    passage: 23,
    token: "p23_t31",
    prompt: "اِنْكِسَارَ kelimesinin nasb âmili nedir?",
    choices: ["إِنَّ", "عَنْ", "اِنْكَسَرَ"],
    explanation:
      "فَإِنَّ içindeki edat ismini nasbeder. Camın kırılması bu cümlenin konusudur.",
  },
  {
    passage: 24,
    token: "p24_t30",
    prompt: "جَمَعْتُ sonrasındaki الْإِبِلَ neden mansubdur?",
    choices: [
      "Toplama fiilinin mef‘ûlüdür",
      "Toplama fiilinin fâilidir",
      "İşaret isminin bedelidir",
    ],
    explanation:
      "Fiildeki تاء işi yapanı, ardından gelen isim toplanan develeri gösterir.",
  },
  {
    passage: 25,
    token: "p25_t34",
    prompt: "وَالْعُيُوبِ hangi isme atıfla mecrûrdur?",
    choices: ["الْأَلْوَانِ", "اللَّازِمِ", "الْهَمْزَةِ"],
    explanation:
      "Lâm harfinin cerrettiği renkler ile kusurlar aynı hükme bağlanır.",
  },
  {
    passage: 26,
    token: "p26_t37",
    prompt: "Son مَسْأَلَةٍ hangi kelimenin muzafun ileyhidir?",
    choices: ["بَعْدَ", "الْعِلْمَ", "جِنْسِ"],
    explanation:
      "Ardışıklık bildiren بَعْدَ zarfı kendisinden sonraki ismi izafetle cerreder.",
  },
  {
    passage: 27,
    token: "p27_t38",
    prompt: "عَمْرٍو kelimesinin cer âmili hangisidir?",
    choices: ["عَنْ", "بَيْنَ", "مِنْ"],
    explanation:
      "Uzaklaşılan kişiyi عَنْ harfi gösterir. Cer alâmeti râ üzerindeki kesradır.",
  },
  {
    passage: 28,
    token: "p28_t7",
    prompt: "ثَلَاثَةُ hangi görevle zamme alır?",
    choices: ["Nâib-i fâil", "Hâl", "Temyiz"],
    explanation:
      "Meçhul زِيدَ fiilinden sonra eklenen miktarı bildiren sayı refedilir.",
  },
  {
    passage: 29,
    token: "p29_t48",
    prompt: "الْمَغْفِرَةَ kelimesini hangi fiil doğrudan nasbeder?",
    choices: ["اُطْلُبْ", "اِسْتَخْرَجَ", "اِسْتَحْجَرَ"],
    explanation:
      "Açıklamadaki emir fiiline “Neyi iste?” diye sorulduğunda cevap bağışlanmadır.",
  },
  {
    passage: 30,
    token: "p30_t50",
    prompt: "نَبَاتُ neden merfûdur?",
    choices: [
      "كَثُرَ fiilinin fâilidir",
      "Yer adının sıfatıdır",
      "إِذَا edatının ismidir",
    ],
    explanation:
      "Çoğalan şey bitki örtüsüdür. Fâil aynı zamanda izafetin ilk unsurudur.",
  },
  {
    passage: 31,
    token: "p31_t35",
    prompt: "İlk سَيْرًا hangi tür mansubdur?",
    choices: ["Mef‘ûl-i mutlak", "Mef‘ûlün bih", "Zaman zarfı"],
    explanation:
      "سَارَ fiilinin kendi masdarı, yürüyüşün nasıl gerçekleştiğini anlatan ifadede kullanılır.",
  },
  {
    passage: 32,
    token: "p32_t39",
    prompt: "أَبْلَغُ hangi görevle merfûdur?",
    choices: [
      "لَكِنَّ edatının haberi",
      "لَكِنَّ edatının ismi",
      "الْبَابَ kelimesinin sıfatı",
    ],
    explanation: "لَكِنَّ isminden sonra gelen üstünlük bildiren haberi refeder.",
  },
  {
    passage: 33,
    token: "p33_t7",
    prompt: "Sondaki وَاحِدٌ ref bakımından hangi isme uyar?",
    choices: ["بَابٌ", "الرُّبَاعِيِّ", "الْمُجَرَّدِ"],
    explanation: "Tek olma niteliği hemen önceki merfû bab ismine aittir.",
  },
  {
    passage: 34,
    token: "p34_t24",
    prompt: "أَصْلِيَّةً hangi unsurun haberidir?",
    choices: ["İkinci يَكُونَ fiilinin", "İlk يَكُونَ fiilinin", "دَحْرَجَ fiilinin"],
    explanation:
      "بِأَنْ sonrasındaki nâkıs fiil, harflerin tamamının aslî olduğunu bildirir ve haberini nasbeder.",
  },
  {
    passage: 35,
    token: "p35_t10",
    prompt: "لِهَذِهِ sonrasındaki السِّتِّ hangi i‘rab hâlindedir?",
    choices: ["Mecrûr", "Merfû", "Mansub"],
    explanation:
      "Lâm sebebiyle işaret ismi mahallen mecrûrdur. Onu açıklayan sayı da kesra alır.",
  },
  {
    passage: 36,
    token: "p36_t20",
    prompt: "الْوَاوِ neden mecrûrdur?",
    choices: [
      "Ekleme masdarının muzafun ileyhidir",
      "Yer zarfının muzafun ileyhidir",
      "Harf sayısının temyizidir",
    ],
    explanation: "زِيَادَةِ masdarı eklenen harfin adına muzaftır.",
  },
  {
    passage: 37,
    token: "p37_t30",
    prompt: "الْقَلَمَ neden fetha almıştır?",
    choices: [
      "Yarma fiilinin mef‘ûlüdür",
      "Zeyd’in sıfatıdır",
      "Fiilin fâilidir",
    ],
    explanation:
      "Kalem yarılan nesnedir. Ardındaki açıklamada aynı nesneye zamirle dönülür.",
  },
  {
    passage: 38,
    token: "p38_t23",
    prompt: "وَاللَّامِ hangi isme atıfla kesra alır?",
    choices: ["الْعَيْنِ", "الْوَاوِ", "الْيَاءِ"],
    explanation:
      "بَيْنَ sonrasındaki ayn adına lâm adı bağlanır. İkisi de mecrûrdur.",
  },
  {
    passage: 39,
    token: "p39_t28",
    prompt: "عَثْيَرَ sonrasındaki زَيْدٌ hangi görevle merfûdur?",
    choices: ["Fâil", "Nâib-i fâil", "Haber"],
    explanation: "طَلَعَ ile açıklanan fiil mâlumdur. Ortaya çıkan kişi Zeyd’dir.",
  },
  {
    passage: 40,
    token: "p40_t36",
    prompt: "الْجِلْبَابَ kelimesinin nasb âmili hangisidir?",
    choices: ["لَبِسَ", "إِذَا", "قَالَ"],
    explanation:
      "Zaman cümlesinde giymek fiili, giyilen nesneyi doğrudan mef‘ûl alır.",
  },
  {
    passage: 41,
    token: "p41_t41",
    prompt: "الْمَصْدَرَيْنِ hangi alâmetle mecrûrdur?",
    choices: ["Yâ", "Elif", "Kesra"],
    explanation:
      "İki masdarı gösteren tesniye isim, اِتِّحَادُ kelimesine izafetle yâ alır.",
  },
  {
    passage: 42,
    token: "p42_t13",
    prompt: "نَوْعَيْنِ kelimesinin sonundaki yâ neyi gösterir?",
    choices: ["Tesniyenin cerrini", "Tesniyenin nasbını", "Çoğulun refini"],
    explanation: "عَلَى harfinden sonra gelen tesniye isim yâ ile mecrûr olur.",
  },
  {
    passage: 43,
    token: "p43_t25",
    prompt: "İlk الْحَجَرَ neden mansubdur?",
    choices: [
      "Yuvarlama fiilinin mef‘ûlüdür",
      "Yuvarlanma fiilinin fâilidir",
      "İşaret isminin bedelidir",
    ],
    explanation: "دَحْرَجْتُ içindeki zamir işi yapar. Taş bu işten etkilenir.",
  },
  {
    passage: 44,
    token: "p44_t11",
    prompt: "بَابَانِ hangi görev ve alâmetle merfûdur?",
    choices: [
      "Haber olarak elifle",
      "Fâil olarak elifle",
      "Haber olarak zammeyle",
    ],
    explanation:
      "هُوَ zamirinin haberi iki babı gösterdiği için tesniye elifini alır.",
  },
  {
    passage: 45,
    token: "p45_t25",
    prompt: "الْأُولَى kelimesinde cer nasıl gösterilir?",
    choices: ["Takdirî kesrayla", "Zâhir kesrayla", "Yâ ile"],
    explanation:
      "İlk lâmı niteleyen sıfat mecrûrdur. Sondaki elif harekeyi göstermez.",
  },
  {
    passage: 46,
    token: "p46_t39",
    prompt: "İlk اِنْتَشَرَ sonrasındaki شَعْرُ neden merfûdur?",
    choices: [
      "Yayılma fiilinin fâilidir",
      "Deri adının sıfatıdır",
      "Meçhul fiilin nâib-i fâilidir",
    ],
    explanation:
      "Yayılan şey tüylerdir. شَعْرُ hem fâil hem de sonraki isme muzaftır.",
  },
  {
    passage: 47,
    token: "p47_t3",
    prompt: "Başlıktaki الْمَزِيدِ hangi kelimenin sıfatıdır?",
    choices: ["الرُّبَاعِيِّ", "مُلْحَقَاتُ", "خَمْسَةٌ"],
    explanation:
      "Ek almış olan rubâîdir. Sıfat onun gibi belirli ve mecrûrdur.",
  },
  {
    passage: 48,
    token: "p48_t22",
    prompt: "آخَرَ mecrûr olduğu hâlde neden fetha alır?",
    choices: ["Gayr-i munsarıf sıfattır", "Tesniye isimdir", "Mebnî zarftır"],
    explanation:
      "حَرْفٍ kelimesinin sıfatı olan آخَرَ burada ال takısı almadan ve muzaf olmadan kullanıldığı için kesra yerine fetha alır.",
  },
  {
    passage: 49,
    token: "p49_t21",
    prompt: "وَالْوَاوِ hangi harf adına atfedilmiştir?",
    choices: ["التَّاءِ", "الْفَاءِ", "الْعَيْنِ"],
    explanation:
      "Eklenen ilk harf tâdır. Vav adı ona atfedilerek aynı cer hükmünü alır.",
  },
  {
    passage: 50,
    token: "p50_t18",
    prompt: "التَّاءِ kelimesini hangi izafet mecrûr kılar?",
    choices: ["زِيَادَةِ التَّاءِ", "أَوَّلِ التَّاءِ", "بَيْنَ التَّاءِ"],
    explanation: "Başa eklenen harfin adı ekleme masdarının muzafun ileyhidir.",
  },
  {
    passage: 51,
    token: "p51_t22",
    prompt: "Vavın yerini bildiren بَيْنَ hangi görevle mansubdur?",
    choices: ["Mekân zarfı", "Zaman zarfı", "Mef‘ûlün bih"],
    explanation:
      "Burada iki kök harfi arasındaki konum belirtildiği için zarf fetha alır.",
  },
  {
    passage: 52,
    token: "p52_t35",
    prompt: "حَقِيقَةَ kelimesini ne nasbeder?",
    choices: ["أَنَّ", "إِنَّمَا", "فِي"],
    explanation:
      "İlhakın hakikatini bildiren izafetin ilk ismi أَنَّ edatının ismidir.",
  },
  {
    passage: 53,
    token: "p53_t5",
    prompt: "وَاثْنَانِ mübteda olarak hangi alâmetle refedilir?",
    choices: ["Elif", "Vav", "Zamme"],
    explanation: "İki sayısı tesniye gibi i‘rab edilir. Baştaki vav bağlaçtır.",
  },
  {
    passage: 54,
    token: "p54_t52",
    prompt: "ظَهْرُهُ içindeki ظَهْرُ hangi fiilin fâilidir?",
    choices: ["دَخَلَ", "خَرَجَ", "يُقَالُ"],
    explanation:
      "Göğsün çıkışı ve sırtın içeri girişi iki ayrı fiille anlatılır. Sırt ikinci fiilin fâilidir.",
  },
  {
    passage: 55,
    token: "p55_t15",
    prompt: "سِتَّةِ hangi âmil sebebiyle mecrûrdur?",
    choices: ["عَلَى", "أَنْ", "يَكُونَ"],
    explanation:
      "Harf sayısını veren tamlamanın başındaki sayıyı عَلَى cerreder.",
  },
  {
    passage: 56,
    token: "p56_t5",
    prompt: "الْمُنْحَصِرَ nasbda hangi isme uyar?",
    choices: ["الْفِعْلَ", "الْأَبْوَابِ", "الْأَقْسَامُ"],
    explanation:
      "Bablarla sınırlı olduğu bildirilen isim أَنَّ edatının ismidir. Sıfatı da mansub olur.",
  },
  {
    passage: 57,
    token: "p57_t15",
    prompt: "لَيْسَ sonrasındaki حَرْفٌ hangi görevle merfûdur?",
    choices: ["Gecikmiş isim", "Öne geçmiş haber", "Nâib-i fâil"],
    explanation:
      "لَيْسَ fiilinin haberi olan yer ifadesi öne geçer. Ardından merfû ismi gelir.",
  },
  {
    passage: 58,
    token: "p58_t60",
    prompt: "قِسْمَيْنِ kelimesinde yâ hangi sebeple gelmiştir?",
    choices: [
      "Tesniye isim harf-i cer almıştır",
      "Tesniye isim mef‘ûl olmuştur",
      "Çoğul isim refedilmiştir",
    ],
    explanation:
      "Lefîfin ikiye ayrıldığını bildiren عَلَى, tesniye ismi yâ ile cerreder.",
  },
  {
    passage: 59,
    token: "p59_t16",
    prompt: "حَرَكَةُ neden merfûdur?",
    choices: [
      "Meçhul fiilin nâib-i fâilidir",
      "Mâlum fiilin fâilidir",
      "İlk dâlın sıfatıdır",
    ],
    explanation: "حُذِفَتْ meçhuldür. Silinen hareke nâib-i fâil görevindedir.",
  },
  {
    passage: 60,
    token: "p60_t9",
    prompt: "مُتَحَرِّكَيْنِ hangi görevle yâ alır?",
    choices: [
      "Tesniye olan mansub haber",
      "Tesniye olan mecrûr sıfat",
      "Tesniye olan merfû isim",
    ],
    explanation:
      "يَكُونَ iki harfin de harekeli olduğunu bildirir. Tesniye haberi yâ ile mansubdur.",
  },
  {
    passage: 61,
    token: "p61_t50",
    prompt: "السَّبْعَةُ neden zamme almıştır?",
    choices: [
      "İkinci الْأَقْسَامُ kelimesinin sıfatıdır",
      "İlk الْأَقْسَامِ kelimesinin sıfatıdır",
      "الْبَيْتُ kelimesinin muzafun ileyhidir",
    ],
    explanation:
      "Sayı sıfatı hemen önündeki الْأَقْسَامُ kelimesine ref bakımından uyar.",
  },
];

export const terkipDrills: TerkipDrill[] = [
  {
    passage: 1,
    phrase: "p1_g3_4",
    prompt: "Allah lafzını niteleyen iki sıfatı seç.",
    explanation: "Rahmân ve Rahîm aynı ismi art arda niteler.",
  },
  {
    passage: 2,
    phrase: "p2_g5_7",
    prompt: "Toplam bab sayısını temyiziyle birlikte seç.",
    explanation:
      "Birler ve onlar vavla bağlanır. Ardından sayılan şeyi bildiren isim gelir.",
  },
  {
    passage: 3,
    phrase: "p3_g11_12",
    prompt: "Birinci babın alâmetinde orta kök harfini bildiren izafeti seç.",
    explanation: "عَيْنُ muzaf, فِعْلِهِ onun muzafun ileyhidir.",
  },
  {
    passage: 4,
    phrase: "p4_g10_12",
    prompt: "Yardım etme örneğindeki fiil cümlesini seç.",
    explanation:
      "Fiili önce fâil, ardından yardım göreni bildiren mef‘ûl izler.",
  },
  {
    passage: 5,
    phrase: "p5_g16_18",
    prompt:
      "İkinci babda muzârinin harekesini bildiren atıflı haberi ilgili câr-mecrûrla seç.",
    explanation:
      "Kesre bildiren habere hangi zamanda geçerli olduğunu gösteren فِي öbeği bağlanır.",
  },
  {
    passage: 6,
    phrase: "p6_g17_18",
    prompt: "Oturma örneğinde yalnız fiili ve fâilini seç.",
    explanation:
      "جَلَسَ lâzımdır. Cümle oturan kişiyi bildiren Zeyd ile tamamlanır.",
  },
  {
    passage: 7,
    phrase: "p7_g30_35",
    prompt: "Boğaz harflerini sayan atıf dizisinin tamamını seç.",
    explanation:
      "İlk harfi vavla bağlanan beş harf izler. Sayıyı bildiren cümle diziden öncedir.",
  },
  {
    passage: 8,
    phrase: "p8_g8_9",
    prompt: "Kapı açma örneğini tanıtan “geçişli fiil örneği” izafetini seç.",
    explanation:
      "مِثَالُ muzaf, الْمُتَعَدِّي ise örneğin türünü belirten muzafun ileyhtir.",
  },
  {
    passage: 9,
    phrase: "p9_g9_18",
    prompt:
      "Dördüncü babın alâmetini açıklayan masdar-ı müevvelin tamamını seç.",
    explanation:
      "أَنْ ile başlayan yapı hem mâzinin hem muzârinin harekesini kapsar.",
  },
  {
    passage: 10,
    phrase: "p10_g5_7",
    prompt:
      "Dördüncü babın bazen lâzım olabileceğini bildiren fiil cümlesini seç.",
    explanation:
      "قَدْ ihtimal bildirir. Nâkıs fiilin haberi لَازِمًا ile cümle tamamlanır.",
  },
  {
    passage: 11,
    phrase: "p11_g18_21",
    prompt: "Beşinci babın yalnız lâzım olduğunu bildiren hasr yapısını seç.",
    explanation:
      "Hasr, لَا ile başlar ve إِلَّا sonrasındaki haberi de içine alır.",
  },
  {
    passage: 12,
    phrase: "p12_g2_3",
    prompt:
      "Örnek sunan sözü dışarıda bırakarak “Zeyd güzel oldu” cümlesini seç.",
    explanation:
      "نَحْوُ örneği tanıtır. Asıl cümle mâzi fiil ile fâilinden oluşur.",
  },
  {
    passage: 13,
    phrase: "p13_g14_16",
    prompt:
      "Altıncı babda kesrenin görüldüğü iki zamanı ortak harf-i cerle seç.",
    explanation: "فِي mâziyi cerreder. Muzâri de mâziye atıfla mecrûrdur.",
  },
  {
    passage: 14,
    phrase: "p14_g13_14",
    prompt: "Sanmak fiilinin iki mef‘ûlünü birlikte seç.",
    explanation:
      "İlki hakkında hüküm verilen kişiyi, ikincisi ona yüklenen niteliği gösterir.",
  },
  {
    passage: 15,
    phrase: "p15_g21_26",
    prompt:
      "Bir harf eklenen türü tanımlayan مَا sonrasındaki sıla cümlesini seç.",
    explanation:
      "Sıla meçhul fiille başlar ve üçlü kökü bildiren câr-mecrûrla biter.",
  },
  {
    passage: 16,
    phrase: "p16_g17_20",
    prompt:
      "İf‘âl babında hemzenin eklenmesini ve yerini birlikte bildiren öbeği seç.",
    explanation:
      "بِزِيَادَةِ ile başlayan izafeti hemzenin başa geldiğini belirten yer ifadesi tamamlar.",
  },
  {
    passage: 17,
    phrase: "p17_g4_6",
    prompt:
      "İf‘âl babının bazen geçişsiz olduğunu bildiren cümleyi وَقَدْ ile birlikte seç.",
    explanation:
      "يَكُونُ fiilinin gizli ismi baba döner. Haberi geçişsizliği bildirir.",
  },
  {
    passage: 18,
    phrase: "p18_g20_22",
    prompt: "Tef‘îl babında ek harfin yerini gösteren zarfı iki sınırıyla seç.",
    explanation: "بَيْنَ zarfını fâ ve ayn adları tamamlar.",
  },
  {
    passage: 19,
    phrase: "p19_g21_22",
    prompt: "Teksîrin mef‘ûlde olduğunu bildiren câr-mecrûru seç.",
    explanation:
      "Son فِي öbeği çokluğun fiille ilgili hangi unsurda görüldüğünü belirtir.",
  },
  {
    passage: 20,
    phrase: "p20_g5_7",
    prompt: "Örnek fiile geçmeden önce verilen üç masdar kalıbını seç.",
    explanation: "İlk masdar kalıbına vavla iki alternatif kalıp bağlanır.",
  },
  {
    passage: 21,
    phrase: "p21_g20_21",
    prompt: "Tek taraflı kullanıma örnek verilen dua cümlesini seç.",
    explanation: "Fiil ve ona bitişen mef‘ûlden sonra açık fâil gelir.",
  },
  {
    passage: 22,
    phrase: "p22_g4_9",
    prompt: "İkinci türü tanımlayan ism-i mevsûlü sılasıyla birlikte seç.",
    explanation:
      "مَا ile başlayan tanım, iki harfin üçlü köke eklendiğini bildiren cümleyi kapsar.",
  },
  {
    passage: 23,
    phrase: "p23_g31_32",
    prompt: "Son açıklamada “camın kırılması” anlamındaki izafeti seç.",
    explanation: "Kırılma masdarı camı bildiren isme muzaftır.",
  },
  {
    passage: 24,
    phrase: "p24_g31_33",
    prompt: "Develerin kendiliğinden toplanmasını anlatan sonuç cümlesini seç.",
    explanation:
      "فَ ile bağlanan fiili “o develer” anlamındaki işaret grubu izler.",
  },
  {
    passage: 25,
    phrase: "p25_g33_34",
    prompt:
      "Renkler ve kusurlar için kullanımı bildiren atıflı câr-mecrûru seç.",
    explanation:
      "İlk isme bitişen lâmın hükmü vavla bağlanan ikinci isme de geçer.",
  },
  {
    passage: 26,
    phrase: "p26_g35_37",
    prompt:
      "Meselelerin birer birer ele alındığını gösteren üç kelimelik ifadeyi seç.",
    explanation:
      "Aynı isim بَعْدَ zarfının iki yanında tekrarlanarak sırayı bildirir.",
  },
  {
    passage: 27,
    phrase: "p27_g35_38",
    prompt:
      "Zeyd’in Amr’dan uzaklaşmasını anlatan fiil cümlesinin tamamını seç.",
    explanation:
      "Fiil ve fâili, uzaklaşılan kişiyi gösteren câr-mecrûr tamamlar.",
  },
  {
    passage: 28,
    phrase: "p28_g7_8",
    prompt: "Üçüncü türde eklenen harf sayısını sayılan isimle seç.",
    explanation:
      "Üç sayısı muzaf, harfler anlamındaki çoğul isim muzafun ileyhtir.",
  },
  {
    passage: 29,
    phrase: "p29_g18_20",
    prompt: "İstif‘âl babının başına eklenen üç harfin atıf dizisini seç.",
    explanation: "Hemzeye önce sîn, ardından tâ atfedilir.",
  },
  {
    passage: 30,
    phrase: "p30_g50_52",
    prompt: "Son örnekte çoğalan şeyi bildiren zincirleme izafeti seç.",
    explanation: "Bitki örtüsü yerin yüzüne, yüz de yere nispet edilir.",
  },
  {
    passage: 31,
    phrase: "p31_g43_44",
    prompt: "Son örnekte hızın arttığını bildiren câr-mecrûru seç.",
    explanation: "Bâ harfine bağlı artış masdarı, hız bildiren isme muzaftır.",
  },
  {
    passage: 32,
    phrase: "p32_g40_42",
    prompt: "Üstünlük karşılaştırmasında diğer babı gösteren مِنْ öbeğini seç.",
    explanation: "مِنْ sonrasında bab adı bir izafetle verilir.",
  },
  {
    passage: 33,
    phrase: "p33_g5_7",
    prompt:
      "Rubâî mücerredin tek bab olduğunu bildiren zamirle başlayan cümleyi seç.",
    explanation:
      "هُوَ mübtedadır. Haber ve onun sıfatı tek bir bab bulunduğunu bildirir.",
  },
  {
    passage: 34,
    phrase: "p34_g22_23",
    prompt: "Rubâî mücerredin “bütün harfleri” anlamındaki izafeti seç.",
    explanation: "جَمِيعُ kapsamı bildirir ve harfler anlamındaki isme muzaftır.",
  },
  {
    passage: 35,
    phrase: "p35_g1_3",
    prompt: "Rubâîye mülhak babları tanıtan başlığın tamamını seç.",
    explanation: "Başlık bablar adıyla başlar ve الرُّبَاعِيِّ sıfatıyla tamamlanır.",
  },
  {
    passage: 36,
    phrase: "p36_g21_23",
    prompt: "Havkale örneğinde vavın yerini gösteren zarf grubunu seç.",
    explanation: "Zarf, fâ ile ayn adlarını alarak vavın yerini sınırlar.",
  },
  {
    passage: 37,
    phrase: "p37_g32_33",
    prompt: "Kalem örneğinin anlamını açan edatı ve ardından gelen fiili seç.",
    explanation: "أَيْ açıklamayı başlatır. Fiile bitişen zamir kaleme döner.",
  },
  {
    passage: 38,
    phrase: "p38_g29_31",
    prompt: "Zeyd’in Kur’an’ı sesli okuduğunu bildiren fiil cümlesini seç.",
    explanation:
      "Okuma fiilini okuyanın adı ve okunan metni bildiren mef‘ûl izler.",
  },
  {
    passage: 39,
    phrase: "p39_g20_24",
    prompt: "Yâ eklenmesini, ayn ile lâm arasındaki yerini de katarak seç.",
    explanation: "Ekleme masdarı ve harf adından sonra بَيْنَ ile yer belirtilir.",
  },
  {
    passage: 40,
    phrase: "p40_g35_37",
    prompt: "“Cilbâbı giydiği zaman” anlamındaki zaman cümlesini seç.",
    explanation: "Zaman edatını giymek fiili ve onun mef‘ûlü izler.",
  },
  {
    passage: 41,
    phrase: "p41_g41_42",
    prompt: "İlhakın tarifinde “iki masdarın uyuşması” izafetini seç.",
    explanation: "Uyuşma bildiren masdar, tesniye olan ikinci isme muzaftır.",
  },
  {
    passage: 42,
    phrase: "p42_g18_24",
    prompt:
      "Birinci türü tanımlayan مَا sonrasındaki sılayı rubâînin sıfatına kadar seç.",
    explanation:
      "Meçhul fiille başlayan sıla, bir harfin rubâî mücerrede eklendiğini anlatır.",
  },
  {
    passage: 43,
    phrase: "p43_g26_27",
    prompt: "Yuvarlanma cümlesinde “o taş” anlamındaki işaret grubunu seç.",
    explanation:
      "ذَلِكَ ile gösterilen varlığı ardından gelen merfû isim açıklar.",
  },
  {
    passage: 44,
    phrase: "p44_g10_11",
    prompt: "İkinci türün bab sayısını bildiren kısa isim cümlesini seç.",
    explanation: "Zamir mübteda, tesniye isim haberdir.",
  },
  {
    passage: 45,
    phrase: "p45_g22_25",
    prompt: "Nûnun yerini bildiren zarf grubunu lâmın sıfatıyla birlikte seç.",
    explanation:
      "بَيْنَ ile başlayan grup ayn ile birinci lâmı sınır olarak verir.",
  },
  {
    passage: 46,
    phrase: "p46_g45_46",
    prompt: "İkinci örnekte “adamın teni” anlamındaki izafeti seç.",
    explanation:
      "وَيُقَالُ sonrasındaki örnekte ten adı, adamı bildiren isme muzaftır.",
  },
  {
    passage: 47,
    phrase: "p47_g4_7",
    prompt:
      "Başlıktan sonra beş babın hangi kalıba bağlandığını bildiren cümlenin tamamını seç.",
    explanation:
      "Sayıyla başlayan cümle, lâm ile kurulan haber öbeğiyle tamamlanır.",
  },
  {
    passage: 48,
    phrase: "p48_g27_28",
    prompt: "Tekrarlanan harfin sonda olduğunu gösteren câr-mecrûru seç.",
    explanation:
      "فِي ile başlayan ikinci yer ifadesi eklenen diğer harfin yerini bildirir.",
  },
  {
    passage: 49,
    phrase: "p49_g7_9",
    prompt: "Çorap giyme örneğinin mâzi, muzâri ve masdarını seç.",
    explanation:
      "مَوْزُونُهُ sonrasındaki üç biçim aynı örnek kökün çekimini gösterir.",
  },
  {
    passage: 50,
    phrase: "p50_g17_24",
    prompt:
      "Tâ ve yânın eklenişini yerleriyle birlikte bildiren öbeğin tamamını seç.",
    explanation:
      "بِزِيَادَةِ ile başlayan yapı önce tâya, sonra yâya ait yer bilgisini verir.",
  },
  {
    passage: 51,
    phrase: "p51_g22_24",
    prompt: "Terahvük örneğinde vavın yerini bildiren zarf grubunu seç.",
    explanation: "Ayn ve lâm adları بَيْنَ zarfının gösterdiği aralığı belirler.",
  },
  {
    passage: 52,
    phrase: "p52_g51_52",
    prompt: "Bâ harfinin tekrarıyla ilhakı anlatan câr-mecrûru seç.",
    explanation:
      "Baştaki bâ harf-i cerdir. Tekrar masdarına muzafun ileyh olan isim ise tekrarlanan harfi gösterir.",
  },
  {
    passage: 53,
    phrase: "p53_g1_4",
    prompt:
      "Mülhaklara tâbi olanları bildiren zincirleme izafeti son sıfatıyla seç.",
    explanation:
      "تَوَابِعُ ile başlayan başlıkta iki izafet birbirine bağlanır. Son sıfat rubâîyi niteler.",
  },
  {
    passage: 54,
    phrase: "p54_g51_52",
    prompt: "Sırtın içeri girdiğini anlatan atıflı fiil cümlesini seç.",
    explanation: "Bağlaçla gelen fiili, iyelik zamiri taşıyan fâil izler.",
  },
  {
    passage: 55,
    phrase: "p55_g14_16",
    prompt: "İslankâ örneğinde mâzinin harf sayısını bildiren câr-mecrûru seç.",
    explanation: "Harf-i cerden sonra sayı ve onun muzafun ileyhi gelir.",
  },
  {
    passage: 56,
    phrase: "p56_g67_68",
    prompt: "Sonda sekiz kısmın ortak adını veren sıfat tamlamasını seç.",
    explanation: "İkinci الْأَقْسَامُ kelimesini belirli sayı sıfatı niteler.",
  },
  {
    passage: 57,
    phrase: "p57_g10_14",
    prompt:
      "Sahih fiilin tarifinde üç kök harfinin karşılığını bildiren فِي öbeğini seç.",
    explanation:
      "İlk tarifte فِي ile başlayan ifade fâ, ayn ve lâm adlarının üçünü de kapsar.",
  },
  {
    passage: 58,
    phrase: "p58_g83_86",
    prompt:
      "Lefîf-i mefrûkun tarifinde iki illet harfinin yerini bildiren فِي öbeğini seç.",
    explanation: "Birinci ve son kök harflerinin adları vavla bağlanır.",
  },
  {
    passage: 59,
    phrase: "p59_g16_18",
    prompt: "Silinen şeyi bildiren izafeti dâlın sıfatıyla birlikte seç.",
    explanation:
      "Hareke dâla nispet edilir. Sıfat hangi dâlın kastedildiğini gösterir.",
  },
  {
    passage: 60,
    phrase: "p60_g57_62",
    prompt:
      "İkinci dâl için verilen üç hareke seçeneğini إِمَّا ile başlayarak seç.",
    explanation: "Üç câr-mecrûr, iki أَوْ ile seçenekler hâlinde sıralanır.",
  },
  {
    passage: 61,
    phrase: "p61_g28_30",
    prompt:
      "Hemzenin orta kök harfine denk geldiğini bildiren câr-mecrûru seç.",
    explanation:
      "İkinci şart cümlesinde فِي ile başlayan öbek عَيْنِهِ ile tamamlanır.",
  },
];
