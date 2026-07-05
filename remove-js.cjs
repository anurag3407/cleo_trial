const fs = require("fs");
const path = require("path");
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".ts")) {
      let content = fs.readFileSync(p, "utf8");
      content = content.replace(/\.js(['"])/g, "$1");
      fs.writeFileSync(p, content);
    }
  }
}
walk("packages/db/src");
