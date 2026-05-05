const fs = require("fs");
const path = require("path");

const folderPath = "./public/games/js"; // sesuaikan kalau beda

// Template lama (pattern regex fleksibel)
const oldPattern = /levels:\s*\{[\s\S]*?lv3:\s*\{\s*enabled:\s*true\s*\}[\s\S]*?\}/g;

// Template baru
const newLevels = `levels: {
    lv1: { enabled: true  },
    lv2: { enabled: false },
    lv3: { enabled: true  },
    lv4: { enabled: true  },
  }`;

fs.readdirSync(folderPath).forEach(file => {
  if (file.endsWith(".js")) {
    const filePath = path.join(folderPath, file);
    let content = fs.readFileSync(filePath, "utf8");

    if (oldPattern.test(content)) {
      content = content.replace(oldPattern, newLevels);
      fs.writeFileSync(filePath, content, "utf8");
      console.log(`✅ Updated: ${file}`);
    } else {
      console.log(`⚠️ Skip (pattern tidak ketemu): ${file}`);
    }
  }
});

console.log("🚀 Selesai update semua file.");