const fs = require("fs");
const path = require("path");

function readPngAsDataUri(relativePath) {
  const filePath = path.join(__dirname, "..", relativePath);
  return `data:image/png;base64,${fs.readFileSync(filePath).toString("base64")}`;
}

const content = `export const embeddedAssetUrls = {
  logo: "${readPngAsDataUri("PortalComercial/assets/bracell_logo-2020.png")}",
  hero: "${readPngAsDataUri("PortalComercial/assets/ea-innovation-hero.png")}"
};
`;

fs.writeFileSync(path.join(__dirname, "..", "PortalComercial", "src", "assetData.ts"), content);
