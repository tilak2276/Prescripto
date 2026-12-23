import dotenv from "dotenv";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "./config/mongodb.js";
import connectCloudinary from "./config/cloudinary.js";
import doctorModel from "./models/doctorModel.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
const assetsDir = path.resolve(__dirname, "..", "frontend", "src", "assets");

const DEFAULT_DOCTOR_PASSWORD = process.env.SEED_DOCTOR_PASSWORD || "Doctor@123";

const seedDoctors = [
  {
    file: "doc1.png",
    name: "Dr. Richard James",
    email: "richard.james@prescripto.com",
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Richard James focuses on preventive medicine, early diagnosis, and comprehensive primary care for adults and families.",
    fees: 500,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc2.png",
    name: "Dr. Emily Larson",
    email: "emily.larson@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS, MD",
    experience: "3 Years",
    about:
      "Dr. Emily Larson specializes in women's health, prenatal care, and personalized gynecological consultations.",
    fees: 600,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc3.png",
    name: "Dr. Sarah Patel",
    email: "sarah.patel@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS, DDVL",
    experience: "2 Years",
    about:
      "Dr. Sarah Patel treats clinical skin, hair, and nail conditions with evidence-based dermatological care.",
    fees: 550,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc4.png",
    name: "Dr. Christopher Lee",
    email: "christopher.lee@prescripto.com",
    speciality: "Pediatricians",
    degree: "MBBS, DCH",
    experience: "5 Years",
    about:
      "Dr. Christopher Lee provides compassionate pediatric care from newborn wellness checks through adolescent health.",
    fees: 500,
    address: { line1: "47th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc5.png",
    name: "Dr. Jennifer Garcia",
    email: "jennifer.garcia@prescripto.com",
    speciality: "Neurologist",
    degree: "MBBS, DM",
    experience: "6 Years",
    about:
      "Dr. Jennifer Garcia diagnoses and manages migraine, neuropathy, epilepsy, and complex neurological disorders.",
    fees: 800,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc6.png",
    name: "Dr. Andrew Williams",
    email: "andrew.williams@prescripto.com",
    speciality: "Gastroenterologist",
    degree: "MBBS, DM",
    experience: "7 Years",
    about:
      "Dr. Andrew Williams specializes in digestive health, liver care, and minimally invasive endoscopic evaluation.",
    fees: 750,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc7.png",
    name: "Dr. Christopher Davis",
    email: "christopher.davis@prescripto.com",
    speciality: "General physician",
    degree: "MBBS, MD",
    experience: "8 Years",
    about:
      "Dr. Christopher Davis brings broad internal medicine experience in chronic disease management and preventive screening.",
    fees: 600,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc8.png",
    name: "Dr. Timothy White",
    email: "timothy.white@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS, MS",
    experience: "5 Years",
    about:
      "Dr. Timothy White offers comprehensive reproductive healthcare, hormonal evaluations, and minimally invasive procedures.",
    fees: 650,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc9.png",
    name: "Dr. Ava Mitchell",
    email: "ava.mitchell@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS, MD",
    experience: "4 Years",
    about:
      "Dr. Ava Mitchell specializes in acne management, eczema, allergic skin conditions, and preventive skin checks.",
    fees: 600,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc10.png",
    name: "Dr. Jeffrey King",
    email: "jeffrey.king@prescripto.com",
    speciality: "Pediatricians",
    degree: "MBBS, MD",
    experience: "6 Years",
    about:
      "Dr. Jeffrey King focuses on childhood immunizations, developmental milestones, and acute pediatric care.",
    fees: 550,
    address: { line1: "47th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc11.png",
    name: "Dr. Zoe Kelly",
    email: "zoe.kelly@prescripto.com",
    speciality: "Neurologist",
    degree: "MBBS, MD, DM",
    experience: "7 Years",
    about:
      "Dr. Zoe Kelly provides patient-centered care for sleep disorders, vertigo, headaches, and neurodegenerative conditions.",
    fees: 850,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc12.png",
    name: "Dr. Patrick Harris",
    email: "patrick.harris@prescripto.com",
    speciality: "Gastroenterologist",
    degree: "MBBS, MD",
    experience: "5 Years",
    about:
      "Dr. Patrick Harris manages acid reflux, irritable bowel conditions, and nutritional gastrointestinal wellness.",
    fees: 700,
    address: { line1: "57th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc13.png",
    name: "Dr. Chloe Evans",
    email: "chloe.evans@prescripto.com",
    speciality: "General physician",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Dr. Chloe Evans emphasizes clear communication, routine health checkups, and holistic day-to-day medical care.",
    fees: 450,
    address: { line1: "17th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc14.png",
    name: "Dr. Ryan Martinez",
    email: "ryan.martinez@prescripto.com",
    speciality: "Gynecologist",
    degree: "MBBS, MD",
    experience: "6 Years",
    about:
      "Dr. Ryan Martinez delivers evidence-based obstetric and gynecological care with a supportive clinical approach.",
    fees: 700,
    address: { line1: "27th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
  {
    file: "doc15.png",
    name: "Dr. Amelia Hill",
    email: "amelia.hill@prescripto.com",
    speciality: "Dermatologist",
    degree: "MBBS, MD",
    experience: "3 Years",
    about:
      "Dr. Amelia Hill helps patients achieve healthy skin through tailored medical and preventive dermatology plans.",
    fees: 500,
    address: { line1: "37th Cross, Richmond", line2: "Circle, Ring Road, London" },
  },
];

async function main() {
  await connectDB();
  await connectCloudinary();

  const hashedPassword = await bcrypt.hash(DEFAULT_DOCTOR_PASSWORD, 10);
  let added = 0;
  let skipped = 0;

  for (const doc of seedDoctors) {
    const exists = await doctorModel.findOne({ email: doc.email });
    if (exists) {
      console.log(`Skipped (already exists): ${doc.name}`);
      skipped += 1;
      continue;
    }

    const imagePath = path.join(assetsDir, doc.file);
    const publicId = `prescripto_seed/${path.basename(doc.file, ".png")}`;
    const upload = await cloudinary.uploader.upload(imagePath, {
      public_id: publicId,
      overwrite: false,
      resource_type: "image",
    });

    await doctorModel.create({
      name: doc.name,
      email: doc.email,
      password: hashedPassword,
      image: upload.secure_url,
      speciality: doc.speciality,
      degree: doc.degree,
      experience: doc.experience,
      about: doc.about,
      available: true,
      fees: doc.fees,
      slots_booked: {},
      address: doc.address,
      date: Date.now(),
    });

    console.log(`Added: ${doc.name} (${doc.speciality})`);
    added += 1;
  }

  const total = await doctorModel.countDocuments();
  console.log(`\nDone. Added: ${added}, Skipped: ${skipped}, Total doctors in DB: ${total}`);
  console.log(`Default password for seeded doctors: ${DEFAULT_DOCTOR_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
