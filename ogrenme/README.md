# Grafik Atölyesi

Bu React uygulamasında kurgusal gayrimenkul yatırım ortaklıklarının (GYO) dönemsel getirilerini ve şirket detaylarını inceleyebilirsin. Tek yerel JSON dosyası günlük işlemleri, şirket profillerini ve ortaklık bilgilerini içerir. Uygulama React ve strict TypeScript kullanır.

`npm run fixtures:generate`, JSON dosyasındaki tüm şirket, ortaklık ve işlem kayıtlarını sabit örneklerden ve formüllerden üretir. Aynı komut her seferinde aynı dosyayı oluşturur. [Veri üreticisi](scripts/generate-market.mjs)

## Çalıştır

```bash
cd ogrenme
npm install
npm run dev
```

[Tarayıcıda aç](http://127.0.0.1:5174/). `npm run typecheck` tipleri denetler. `npm run build` tip kontrolünü çalıştırıp üretim paketini oluşturur.

## Kodu bu sırayla oku

| Dosya                                                          | Odaklanacağın yer                                                                                          |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [App.tsx](src/App.tsx)                                         | `period` ve `selectedCode` React state'inde tutulur. Grafik ve TanStack tablosu aynı `rows` dizisini alır. |
| [market.ts](src/market.ts)                                     | `getReturns` son fiyatı ilk fiyata böler ve 1 çıkarır. Örneğin `25 / 20 - 1 = 0.25` ekranda %25 görünür.   |
| [chartOptions.ts](src/chartOptions.ts)                         | `xAxis` ve `yAxis` eksenleri, `series` veriyi ve çizim türünü belirler.                                    |
| [BaseChart.tsx](src/BaseChart.tsx)                             | React ile ECharts'ı birbirine bağlayan ortak bileşen.                                                      |
| [models.ts](src/models.ts) ve [marketApi.ts](src/marketApi.ts) | JSON sözleşmesinin TypeScript tipleri ve ilk isteği paylaşan veri yükleyicisi.                             |

## ECharts nasıl kullanılır?

1. `BaseChart.tsx` içinde çizgi, çubuk, eksenler, tooltip ve Canvas modülleri `register(...)` ile kaydedilir.
2. `chartOptions.ts` çizimin tarifini oluşturur. Şirket kodları Y eksenine, getiriler seri verisine verildiği için getiri grafiği yatay çubuklar çizer. Tarih X eksenine verildiğinde kapanış fiyatı çizgi olarak gösterilir.
3. `BaseChart.tsx`, `useRef` ile kapsayıcıyı alıp `init(container)` çağırır. `setOption(option)` seçenekleri örneğe uygular. `ResizeObserver` boyut değişikliklerinde `resize()` çağırır. Bileşen kaldırılınca `dispose()` grafik kaynaklarını temizler.
4. Çubuğa tıklanınca ECharts olayındaki şirket kodu React'e döner. `App.tsx` bu kodu state'e yazar ve şirket detayı güncellenir.

[Apache ECharts modül ve TypeScript kılavuzu](https://echarts.apache.org/handbook/en/basics/import/) · [Grafik kapsayıcısı ve boyutu](https://echarts.apache.org/handbook/en/concepts/chart-size/) · [Olaylar](https://echarts.apache.org/handbook/en/concepts/event/)

## Uygulama yapısı

Grafik bileşenini, grafik seçeneklerini ve hesaplamaları ayırmak kurumsal uygulamalara uygundur. Bu atölye, yerel JSON'un temel alanlarını kontrol eder. Üretimde API'nin iç kayıtları çalışma anında doğrulanır. Finansal hesaplar ve etkileşimler otomatik testlerle korunur. Erişilebilir tablo alternatifi, veri yükleme hataları ve veri tarihinin kullanıcıya gösterilmesi de ekranın parçasıdır.

## Tarayıcıda kodu dene

1. `App.tsx` içinde `useState<Period>(3)` değerini `useState<Period>(6)` yapıp sayfayı yenile. Ardından `7` ile dene ve `npm run typecheck` çıktısını incele. `Period` yalnızca `1 | 3 | 6` değerlerini kabul eder.
2. `public/data/market.json` içinde `DEMO-01` kaydının `companyProfile.city` alanını değiştir. Sayfayı yenileyip şirket profiline bak.
3. `chartOptions.ts` içinde fiyat serisinin `areaStyle` satırını kaldır. Fiyat çizgisi kalır ve çizginin altındaki dolgu kalkar.

Uygulama çalışırken değişiklikleri kaydetmen yeterli. İlk denemede başlangıç değerini görmek için sayfayı yenile, çünkü Vite hızlı yenileme sırasında açık React durumunu koruyabilir.
