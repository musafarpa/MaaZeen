const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const images = [
  'public/images/hero-mother-baby.jpg',
  'public/images/about-baby-feet.jpg',
  'public/images/about-herbs.jpg',
  'public/images/svc-postnatal.jpg',
  'public/images/svc-prenatal.jpg',
  'public/images/svc-baby-massage.jpg',
  'public/images/svc-lactation.jpg',
  'public/images/svc-wellness.jpg',
  'public/images/svc-relax.jpg',
  'public/images/svc-joint.jpg',
  'public/images/svc-infertility.jpg',
  'team_lead_doctor.jpg',
  'team_doctor_2.jpg',
  'team_therapist.jpg',
  'team_counselor.jpg',
  'gal_treatment_room.jpg',
  'gal_mother_baby.jpg',
  'gal_oil_bowl.jpg',
  'gal_baby_feet.jpg',
  'gal_abhyanga.jpg',
  'gal_meal.jpg',
  'gal_herbs.jpg',
  'gal_recovery_room.jpg',
  'gal_courtyard.jpg',
  'gal_shirodhara.jpg'
];

async function convertAll() {
  const dimensions = {};
  for (const imgPath of images) {
    if (!fs.existsSync(imgPath)) {
      console.log(`Skipping missing: ${imgPath}`);
      continue;
    }

    const metadata = await sharp(imgPath).metadata();
    dimensions[imgPath] = { width: metadata.width, height: metadata.height };

    const webpPath = imgPath.replace(/\.(jpg|jpeg|png)$/i, '.webp');
    await sharp(imgPath)
      .webp({ quality: 85, effort: 6 })
      .toFile(webpPath);

    const origSize = fs.statSync(imgPath).size;
    const webpSize = fs.statSync(webpPath).size;
    const savings = Math.round((1 - webpSize / origSize) * 100);

    console.log(`Converted ${imgPath} -> ${webpPath} (${dimensions[imgPath].width}x${dimensions[imgPath].height}): ${(origSize/1024).toFixed(1)}KB -> ${(webpSize/1024).toFixed(1)}KB (${savings}% savings)`);
  }

  fs.writeFileSync('scratch/image_dimensions.json', JSON.stringify(dimensions, null, 2), 'utf8');
  console.log('Saved dimensions to scratch/image_dimensions.json');
}

convertAll().catch(console.error);
