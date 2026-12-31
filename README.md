# Çat Kapı

iOS ve Android için okey masasında geçen özgün bir taş oyunu. Komşular çat kapı geldi, masa kuruldu: taşlarını iki köşeye eşleştirip ıstakasını ilk boşaltan kazanır. İnternetsiz oynanır. Oyun Godot ile geliştiriliyor (`godot/`); depo kökünde ilk Expo (React Native) sürümü duruyor.

## Kurallar

- Sıran gelince sol ya da sağ köşeye bir taş atarsın. Taş, köşedekiyle aynı renkte (kırmızı, sarı, mavi, siyah) ya da aynı sayıda olmalı.
- Uygun taşın yoksa ortadan bir taş çekersin.
- **Çift:** attığın taşla iki köşede aynı sayı olursa bir taş daha atabilirsin.
- **Masaya vur:** tek taşın kalınca, sıradaki komşu oynamadan masaya vurmazsan iki taş alırsın.

| Taş | Etkisi |
|---|---|
| Okey | Kapalı köşeye bile atılır, rengi atan seçer |
| Kaşık | Atıldığı köşe sıradaki oyuncuya bir tur kapanır |
| Yancılar | Sıradaki oyuncu iki taş alır, yine de oynar |
| Elden Ele | Herkes rastgele bir taşını sıradakine verir |
| Çaylar Benden | Rengi atan seçer, diğer herkes bir taş alır |

## Godot sürümü

Godot 4.8 (standart sürüm, .NET değil) ile `godot/project.godot` dosyasını aç, F5 ile oyna.

- `scripts/engine`: kurallar, taş seti ve botlar. Ekrandan bağımsızdır.
- `scripts/app`: maç akışı, ses, titreşim ve kayıt.
- `scripts/ui`: çizimler, renkler, masa yerleşimi ve ortak düğmeler.
- `scripts/screens`: ekranlar. Oyuncunun gördüğü bütün metinler `scripts/texts.gd` içindedir.

Testler:

```bash
godot --headless --path godot --import
godot --headless --path godot --script res://tests/run_rules.gd
godot --headless --path godot --script res://tests/run_screens.gd
```

`tests/parity.json`, Expo sürümünde oynanmış 60 maçın kaydıdır. Godot kuralları her hamlede aynı sonucu vermek zorundadır. Kurallar bilerek değişirse bu kayıt ve `test_parity` kaldırılmalıdır.

Telefona çıkarmak için Android ve iOS ayarları `godot/export_presets.cfg` içinde hazır. İmza bilgileri depoya konmaz.

## Expo sürümü

### Çalıştırma

```bash
npm install
npx expo start      # QR kodu telefondaki Expo Go ile okut
```

### Komutlar

| Komut | Ne yapar |
|---|---|
| `npm test` | Kural motorunun testleri |
| `npm run typecheck` / `npm run lint` | Tip denetimi ve lint |
| `npm run simulate` | Botları binlerce el oynatıp denge raporu verir |
| `python3 tools/make_sounds.py` | Ses efektlerini yeniden üretir |
| `node tools/make_icons.cjs` | Uygulama ikonlarını yeniden üretir (Playwright gerekir) |

### Mağaza sürümü

```bash
npx eas-cli@latest init                                        # ilk seferde projeyi Expo hesabına bağlar
npx eas-cli@latest build --profile preview --platform android  # telefona kurulabilen APK
npx eas-cli@latest build --profile production --platform all   # App Store ve Google Play paketleri
```

Uygulama kimliği `com.rosatekko.catkapi` (`app.json`). Mağazaya ilk yüklemeden sonra değiştirilemez.

### Kod yapısı

- `src/engine`: kurallar, taş seti ve botlar. Arayüzden bağımsız, saf fonksiyonlar.
- `src/app`: oyun döngüsü, kayıt, ses ve titreşim.
- `src/ui`, `src/screens`: çizimler, animasyonlar ve ekranlar.
- `src/strings.ts`: oyun metinleri.
