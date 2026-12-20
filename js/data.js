/* Demo içeriği: konular, modüller ve soru havuzu.
   Her soru: [soru metni, [seçenekler], doğru seçenek indeksi] */
window.CONTENT = {
  topics: [
    {
      id: 'A',
      title: 'Dijital Okuryazarlık',
      icon: '📱',
      practical:
        'Bir arkadaşın veya aile üyen için çevrimiçi güvenlikle ilgili 5 maddelik kısa bir rehber hazırla ve nasıl anlattığını yaz.'
    },
    {
      id: 'B',
      title: 'Temel Sağlık ve Hijyen',
      icon: '🩺',
      practical:
        'Yakınındaki en az 3 aileye el yıkama ve temiz su konusunda 10 dakikalık bir bilgilendirme yap; neyi nasıl anlattığını ve aldığın tepkileri özetle.'
    }
  ],
  modules: [
    {
      id: 'A1', topic: 'A', minutes: 8,
      title: 'Telefon ve internet temelleri',
      summary: 'Mobil veri, Wi-Fi, arama motorları ve şarjı verimli kullanma.',
      questions: [
        ['Mobil veri nedir?', ['Telefonun operatör şebekesi üzerinden internete bağlanması', 'Telefonun şarj olma hızı', 'Wi-Fi şifresinin kısa adı'], 0],
        ['Wi-Fi ile mobil veri arasındaki temel fark nedir?', ['Wi-Fi yerel bir kablosuz ağ üzerinden, mobil veri operatör şebekesi üzerinden bağlanır', 'İkisi de aynı şeydir', 'Wi-Fi sadece arama yapmaya yarar'], 0],
        ['Eğitim videolarını önceden indirmenin faydası nedir?', ['Bağlantı olmadığında da izleyebilmek', 'Telefonun daha hızlı şarj olması', 'Daha fazla reklam görmek'], 0],
        ['Güçlü bir parola hangisidir?', ['Uzun ve tahmin edilmesi zor olan', 'Doğum günün', '1234'], 0],
        ['Telefonun şarjını daha uzun tutmak için ne yapılabilir?', ['Ekran parlaklığını azaltmak', 'Tüm uygulamaları açık bırakmak', 'Ekranı sürekli açık tutmak'], 0],
        ['Arama motoru ne işe yarar?', ['İnternette bilgi bulmaya', 'Telefonu şarj etmeye', 'Mesajları silmeye'], 0]
      ]
    },
    {
      id: 'A2', topic: 'A', minutes: 9,
      title: 'Çevrimiçi güvenlik ve dolandırıcılık',
      summary: 'Sahte mesajları tanıma, parola ve iki adımlı doğrulama.',
      questions: [
        ['Bilmediğin bir numaradan "ödül kazandın, kodu paylaş" mesajı geldi. Ne yaparsın?', ['Kodu paylaşmam, bu büyük olasılıkla dolandırıcılıktır', 'Kodu hemen gönderirim', 'Mesajı herkese iletirim'], 0],
        ['Banka veya mobil para PIN kodunu kiminle paylaşmalısın?', ['Kimseyle', 'Yakın arkadaşınla', 'Mobil para görevlisiyle'], 0],
        ['İki adımlı doğrulama nedir?', ['Girişte paroladan başka ek bir kod da istenmesi', 'İki kez şifre değiştirmek', 'İki telefon kullanmak'], 0],
        ['Şüpheli bir bağlantı geldiğinde ne yapmalısın?', ['Güvenmiyorsan tıklamamalısın', 'Hemen tıklamalısın', 'Tüm kişilerine göndermelisin'], 0],
        ['Tüm hesaplarda aynı parolayı kullanmak neden risklidir?', ['Biri ele geçerse tüm hesaplar tehlikeye girer', 'Parola eskir', 'Telefon yavaşlar'], 0],
        ['Ekran kilidi neden önemlidir?', ['Telefon kaybolursa verilere erişimi zorlaştırır', 'Telefonu hızlandırır', 'İnterneti ucuzlatır'], 0]
      ]
    },
    {
      id: 'A3', topic: 'A', minutes: 10,
      title: 'Mobil ödeme ve dijital para',
      summary: 'Mobil parayı güvenle kullanma, işlem kontrolü ve tasarruf.',
      questions: [
        ['Mobil para ile ne yapılabilir?', ['Para göndermek ve fatura ödemek', 'Sadece fotoğraf çekmek', 'Sadece oyun oynamak'], 0],
        ['Bir işlemi onaylamadan önce neyi kontrol etmelisin?', ['Alıcının numarasını ve tutarı', 'Telefonun rengini', 'Sadece saati'], 0],
        ['Biri PIN kodunu isterse (görevli olduğunu söylese bile) ne yaparsın?', ['Vermem', 'Hemen veririm', 'Yarısını söylerim'], 0],
        ['İşlem onay mesajını (SMS) saklamak neden iyidir?', ['Bir sorun olursa kanıt olur', 'Telefonun hafızasını doldurur', 'Faydası yoktur'], 0],
        ['Küçük ama düzenli tasarruf için en uygun yaklaşım hangisidir?', ['Her ay küçük bir miktarı ayırıp biriktirmek', 'Hiç biriktirmemek', 'Tüm parayı tek günde harcamak'], 0],
        ['Yanlış numaraya para gönderdiysen ilk ne yapmalısın?', ['Hemen hizmet sağlayıcıya bildirmeliyim', 'Beklemeliyim', 'Hesabımı kapatmalıyım'], 0]
      ]
    },
    {
      id: 'B1', topic: 'B', minutes: 8,
      title: 'El yıkama ve temiz su',
      summary: 'Doğru el yıkama, suyu güvenli hale getirme ve hijyen alışkanlıkları.',
      questions: [
        ['Eller en az ne kadar süre sabunla yıkanmalıdır?', ['20 saniye', '2 saniye', 'Hiç yıkamaya gerek yok'], 0],
        ['Hangi durumda ellerin mutlaka yıkanması gerekir?', ['Yemekten önce ve tuvaletten sonra', 'Sadece sabahları', 'Hiçbir zaman'], 0],
        ['İçme suyunun temiz olduğundan emin değilsen ne yapmalısın?', ['Kaynatmalı veya uygun şekilde arıtmalısın', 'Olduğu gibi içmelisin', 'Üzerine toprak atmalısın'], 0],
        ['Suyu güvenli hale getirmek için kaynatırken ne kadar kaynatmak önerilir?', ['Kaynama başladıktan sonra en az 1 dakika', 'Birkaç saniye', 'Hiç kaynatmadan'], 0],
        ['Yiyecekleri örtülü tutmak neden önemlidir?', ['Sinek ve kirlenmeden korur', 'Daha güzel görünür', 'Daha hızlı pişer'], 0],
        ['Atıkları içme suyu kaynağından uzak tutmak neden önemlidir?', ['Suyun kirlenmesini önler', 'Suyun rengini değiştirir', 'Önemi yoktur'], 0]
      ]
    },
    {
      id: 'B2', topic: 'B', minutes: 10,
      title: 'Ateş, ishal ve ilk yardım',
      summary: 'Sık görülen durumlarda ne yapılır, ne zaman sağlık kuruluşuna gidilir.',
      questions: [
        ['İshalde en önemli şey nedir?', ['Kaybedilen sıvıyı yerine koymak', 'Hiç sıvı vermemek', 'Sadece aç kalmak'], 0],
        ['Oral rehidrasyon tuzu (ORS) ne işe yarar?', ['Vücudun kaybettiği su ve tuzu dengelemeye yardım eder', 'Ateşi anında keser', 'Yarayı kapatır'], 0],
        ['Bir bebekte yüksek ateş varsa ne yapılmalıdır?', ['En kısa sürede sağlık kuruluşuna başvurmalı', 'Beklenmeli', 'Evde hiçbir şey yapılmamalı'], 0],
        ['Küçük bir kesikte ilk adım nedir?', ['Temiz suyla yıkayıp temiz bir bezle kapatmak', 'Üzerine toprak sürmek', 'Açık bırakmak'], 0],
        ['Yanık olduğunda ilk ne yapılmalıdır?', ['Yanık yeri serin akan suyla soğutmak', 'Üzerine yağ sürmek', 'Hemen buz dolu poşet bastırmak'], 0],
        ['Şiddetli kanamada ne yapılmalıdır?', ['Temiz bir bezle kanayan yere doğrudan baskı uygulamak', 'Kanamayı görmezden gelmek', 'Yarayı sıkıca açmak'], 0]
      ]
    },
    {
      id: 'B3', topic: 'B', minutes: 9,
      title: 'Anne-çocuk sağlığı ve aşılar',
      summary: 'Aşılar, emzirme, gebelik takibi ve çocukların büyüme izlemesi.',
      questions: [
        ['Aşıların temel amacı nedir?', ['Hastalıklardan korumak', 'Hastalığı yaymak', 'Ateşi artırmak'], 0],
        ['Dünya Sağlık Örgütü bebekler için ilk 6 ay nasıl beslenmeyi önerir?', ['Sadece anne sütü ile', 'Sadece inek sütü ile', 'Sadece su ile'], 0],
        ['Gebelikte neden düzenli kontrole gidilmelidir?', ['Anne ve bebeğin sağlığını izlemek için', 'Gereksizdir', 'Sadece kayıt için'], 0],
        ['Çocuğun aşı takvimi nereden takip edilir?', ['Aşı kartından', 'Telefon rehberinden', 'Alışveriş listesinden'], 0],
        ['Cibinlik kullanmak (sivrisinek ağı) neyden korumaya yardımcı olur?', ['Sıtma gibi sivrisinekle bulaşan hastalıklardan', 'Grip ve soğuk algınlığından', 'Diş çürüğünden'], 0],
        ['Çocukların büyüme takibi (boy ve kilo ölçümü) neden önemlidir?', ['Beslenme ve gelişim sorunlarını erken fark etmek için', 'Sadece fotoğraf için', 'Önemi yoktur'], 0]
      ]
    }
  ]
};
