# Bisiklet Ağı

Bir şehir bisikleti ağının bir haftalık kullanımını incelemek için tek ekranlı React ve TypeScript demosu. Bölge seçimi özet sayılarını, ECharts grafiklerini ve TanStack Table istasyon tablosunu birlikte günceller.

Altı kurgusal istasyonun alış, iade ve kapasite örnekleri kaynakta sabit olarak tanımlıdır. Uygulama bir API adresi, erişim bilgisi veya veri üretim adımı gerektirmez. [Örnek kayıtlar](src/features/bike/data.ts)

## Çalıştırma

```bash
npm install
npm run dev
```

`npm run build` statik üretim paketini oluşturur. `npm run lint` ve `npm test` kaynak kodunu denetler. Tarayıcı testleri için Chromium kurulumundan sonra `npm run test:e2e` çalıştırın.
