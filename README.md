# Çat Kapı

iOS ve Android için özgün bir kart oyunu. Elindeki kartlar eve habersiz gelen misafirler; onları iki kapıdan uğurlayıp evi ilk boşaltan kazanır. Expo (React Native) ve TypeScript ile yazıldı, internetsiz oynanır.

## Kurallar

- Sıran gelince ön ya da arka kapıya bir kart oynarsın. Kart, kapıdakiyle aynı takımdan (çay, terlik, kolonya, şemsiye) ya da aynı sayıdan olmalı.
- Uygun kartın yoksa merdivenden bir misafir alırsın.
- **Çifte kapı:** oynadığın kartla iki kapıda aynı sayı olursa bir kart daha oynayabilirsin.
- **Zil:** tek kartın kalınca, sıradaki komşu oynamadan zile basmazsan iki kart alırsın.

| Kart | Etkisi |
|---|---|
| Kilit | Oynandığı kapı sıradaki oyuncuya bir tur kapanır |
| Kuzenler | Sıradaki oyuncu iki kart alır, yine de oynar |
| Cereyan | Herkes rastgele bir kartını sıradakine verir |
| Kapıcı | Kilitli kapıya bile oynanır, takımı oynayan seçer |
| Altın Günü | Takımı oynayan seçer, diğer herkes bir kart alır |

## Çalıştırma

```bash
npm install
npx expo start      # QR kodu telefondaki Expo Go ile okut
```

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm test` | Kural motorunun testleri |
| `npm run typecheck` / `npm run lint` | Tip denetimi ve lint |
| `npm run simulate` | Botları binlerce el oynatıp denge raporu verir |
| `python3 tools/make_sounds.py` | Ses efektlerini yeniden üretir |
| `node tools/make_icons.cjs` | Uygulama ikonlarını yeniden üretir (Playwright gerekir) |

## Mağaza sürümü

```bash
npx eas-cli@latest init                                        # ilk seferde projeyi Expo hesabına bağlar
npx eas-cli@latest build --profile preview --platform android  # telefona kurulabilen APK
npx eas-cli@latest build --profile production --platform all   # App Store ve Google Play paketleri
```

Uygulama kimliği `com.rosatekko.catkapi` (`app.json`). Mağazaya ilk yüklemeden sonra değiştirilemez.

## Kod yapısı

- `src/engine`: kurallar, deste ve botlar. Arayüzden bağımsız, saf fonksiyonlar.
- `src/app`: oyun döngüsü, kayıt, ses ve titreşim.
- `src/ui`, `src/screens`: çizimler, animasyonlar ve ekranlar.
- `src/strings.ts`: oyun metinleri.
