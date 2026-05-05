const fs = require('fs');
const path = require('path');

const folder = './public/games/js'; // sesuaikan kalau beda

fs.readdirSync(folder).forEach(file => {
  if (!file.endsWith('.js')) return;

  const filePath = path.join(folder, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // hanya ubah yang salah
  const updated = content.replace(
    /mascotImage\s*:\s*['"]images\/games\//g,
    "mascotImage: '../images/games/"
  );

  if (content !== updated) {
    fs.writeFileSync(filePath, updated, 'utf8');
    console.log('✔ FIXED:', file);
  }
});

console.log('✅ Selesai semua');