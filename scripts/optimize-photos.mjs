import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_DIR = path.resolve(process.cwd(), 'photos');
const OUTPUT_DIR = path.resolve(process.cwd(), 'public', 'images');

const PHOTO_MAP = [
  ['1AA3A5D6-A153-433A-AC11-92B5BD83FD26.PNG', 'brasserie-rose-01.webp'],
  ['F6BB21CB-B3EA-4FC9-A7FF-C9763399EFFF.PNG', 'brasserie-rose-02.webp'],
  ['856866EB-E2AB-4695-BC87-248FD39F4FFB.PNG', 'brasserie-rose-03.webp'],
  ['20137A8C-9623-48DC-9844-0A874C7EAA97.PNG', 'love-gallery-01.webp'],
  ['58232A0C-CDC1-46A1-95D1-CF79819687FE.PNG', 'love-gallery-02.webp'],
  ['4D8B3F49-72E6-4757-9A8C-4ADD64A3479B.PNG', 'banquette-sunglasses.webp'],
  ['D876C59C-0D3E-4B71-8BDC-5588AEF70E12.PNG', 'fez-duo-brasserie.webp'],
  ['2CD403CB-D583-4EE5-BA3B-DBF5C62E15E1.PNG', 'crimson-salon-01.webp'],
  ['E46A270B-CA6C-441D-99A9-2C6BDAC16C91.PNG', 'chandelier-dance.webp'],
  ['3E20EDDF-DD5C-4446-9FD2-93A82D287684.PNG', 'silver-mint-tea.webp'],
  ['86AED79E-0207-4C02-9505-9986C232D7D9.PNG', 'gold-brocade-hall.webp'],
  ['95A3EB67-A6BE-4EC1-8140-92D00AE74E06.PNG', 'brass-lamps-portrait.webp'],
  ['IMG_5574.JPG', 'dusk-rooftop-table.webp'],
  ['5064E5AE-E1A7-48E6-9255-031D91D5F4BD.PNG', 'emerald-salon-fez.webp'],
  ['60399251-0810-4E6C-ABBA-F84EF43C3691.PNG', 'emerald-bar-duo.webp'],
  ['AFCD12FF-5082-41B4-AAD3-084A8FE41DE1.PNG', 'emerald-salon-gown.webp'],
  ['51CDCD7B-19F8-4211-8485-2B1AA87C5DD4.PNG', 'medina-rooftop-blush.webp'],
  ['68D387B5-6122-4511-B2B6-4ED1D6B1D24D.PNG', 'beaded-lantern-terrace.webp'],
  ['C16A1D8A-7733-473D-89D8-874F5A7DF659.PNG', 'terracotta-spritz.webp'],
  ['DSCF2517.JPG', 'golden-hour-conservatory.webp'],
  ['NZ6_0102.jpg', 'medina-couple-wall.webp'],
  ['NZ6_0243.jpg', 'medina-couple-arch.webp'],
  ['NZ6_3634.jpg', 'palmeraie-camel.webp'],
  ['NZ6_3722.jpg', 'palmeraie-group-buggies.webp'],
  ['NZ6_3728.jpg', 'palmeraie-saffron-buggy.webp'],
  ['pexels-barry-talley-991998428-20453463.jpg', 'riad-blue-pool.webp'],
  ['pexels-juan-tapias-695500451-29559675.jpg', 'casa-raffia-interior.webp'],
  ['pexels-simohamed-dehbi-284433537-13070498.jpg', 'riad-emerald-pool.webp'],
];

async function run() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  let totalBytes = 0;

  for (const [srcName, destName] of PHOTO_MAP) {
    const srcPath = path.join(SOURCE_DIR, srcName);
    const destPath = path.join(OUTPUT_DIR, destName);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing source photo: ${srcPath}`);
    }

    const info = await sharp(srcPath)
      .rotate()
      .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(destPath);

    totalBytes += info.size;
    console.log(
      `${destName.padEnd(32)} ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`
    );
  }

  console.log(`\nConverted ${PHOTO_MAP.length} photos -> ${(totalBytes / (1024 * 1024)).toFixed(2)} MB total`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
