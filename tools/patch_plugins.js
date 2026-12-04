// npm install/ci sonrası çalışır: AGP 9 ile derlenmeyen eklenti Gradle dosyalarını düzeltir.
// Eklentinin AGP 9 uyumlu yeni sürümü çıkınca ilgili satırı silebilirsin.
const fs = require('fs');
const path = require('path');

const fixes = [
  {
    file: 'node_modules/@capacitor-community/in-app-review/android/build.gradle',
    rules: [
      // AGP 9: proguard-android.txt desteklenmiyor
      [/getDefaultProguardFile\('proguard-android\.txt'\)/g, "getDefaultProguardFile('proguard-android-optimize.txt')"],
      // AGP 9: lintOptions kaldırıldı, yerine lint
      [/\blintOptions\s*\{/g, 'lint {']
    ]
  }
];

for (const { file, rules } of fixes) {
  const p = path.join(__dirname, '..', file);
  if (!fs.existsSync(p)) continue;
  const before = fs.readFileSync(p, 'utf8');
  let s = before;
  for (const [re, to] of rules) s = s.replace(re, to);
  if (s !== before) {
    fs.writeFileSync(p, s);
    console.log('[patch_plugins] düzeltildi:', file);
  }
}
