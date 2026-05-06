require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Issue = require("./models/Issue");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/civicsense";

const DEMO_USERS = [
  { role: "citizen", name: "Usman", email: "usman@email.com", password: "pass123", ward: "Ward 1, Sector 1–2" },
  { role: "citizen", name: "Aryan Mehta", email: "aryan@email.com", password: "pass123", ward: "Ward 5, Sector 5–8" },
  { role: "citizen", name: "Priya Sharma", email: "priya@email.com", password: "pass123", ward: "Ward 3, Sector 2–4" },
  { role: "citizen", name: "Ravi Kumar", email: "ravi@email.com", password: "pass123", ward: "Ward 7, Sector 9–12" },
  { role: "authority", name: "Commissioner Verma", email: "commissioner@civis.gov", password: "admin123", department: "Municipal Corporation" },
  { role: "official", name: "Faiq", email: "faiq@civis.gov", password: "off123", department: "Public Works & Maintenance", phone: "9800000099" },
  { role: "official", name: "Suresh Yadav", email: "suresh@civis.gov", password: "off123", department: "Roads & Infrastructure", phone: "9800001111" },
  { role: "official", name: "Deepak Singh", email: "deepak@civis.gov", password: "off123", department: "Sanitation & Waste", phone: "9800002222" },
  { role: "official", name: "Meena Patil", email: "meena@civis.gov", password: "off123", department: "Electrical & Lighting", phone: "9800003333" },
  { role: "official", name: "Rajan Pillai", email: "rajan@civis.gov", password: "off123", department: "Water & Drainage", phone: "9800004444" },
];

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  console.log("Wiping existing users and issues…");
  await User.deleteMany({});
  await Issue.deleteMany({});

  console.log("Inserting demo users…");
  const usersByEmail = {};
  for (const u of DEMO_USERS) {
    const user = new User(u);
    await user.save();
    usersByEmail[u.email] = user;
    console.log(`  + ${u.role.padEnd(10)} ${u.name.padEnd(22)} ${u.email}`);
  }

  const aryan = usersByEmail["aryan@email.com"];
  const priya = usersByEmail["priya@email.com"];
  const ravi = usersByEmail["ravi@email.com"];
  const suresh = usersByEmail["suresh@civis.gov"];
  const deepak = usersByEmail["deepak@civis.gov"];
  const rajan = usersByEmail["rajan@civis.gov"];

  console.log("Inserting demo issues…");
  const ISSUES = [
    {
      title: "Large pothole on MG Road",
      category: "road", location: "MG Road, Sector 5",
      x: 38, y: 42, status: "Assigned", priority: "High",
      reportedBy: aryan._id, assignedTo: suresh._id,
      date: "2026-04-20",
      description: "Deep pothole causing near-accidents daily near the market junction. Has been here for over 3 weeks.",
      upvotes: 34, comments: 5,
    },
    {
      title: "Street lights out on Park Ave",
      category: "lights", location: "Park Avenue, Block B",
      x: 62, y: 28, status: "Pending", priority: "Medium",
      reportedBy: priya._id, assignedTo: null,
      date: "2026-04-22",
      description: "Three consecutive street lights have been non-functional for 2 weeks, making the stretch very unsafe at night.",
      upvotes: 18, comments: 2,
    },
    {
      title: "Overflowing garbage near school",
      category: "garbage", location: "School Road, Sector 12",
      x: 25, y: 65, status: "In Progress", priority: "High",
      reportedBy: aryan._id, assignedTo: deepak._id,
      date: "2026-04-19",
      description: "Uncollected garbage for 5 days creating serious health hazard for school children.",
      upvotes: 52, comments: 11,
    },
    {
      title: "Illegal encroachment on footpath",
      category: "encroach", location: "Main Market, Sector 8",
      x: 55, y: 60, status: "Under Review", priority: "Medium",
      reportedBy: ravi._id, assignedTo: null,
      date: "2026-04-23",
      description: "Shop owner has blocked the public footpath with merchandise and temporary structure.",
      upvotes: 9, comments: 1,
    },
    {
      title: "Water pipe burst flooding road",
      category: "water", location: "Green Colony, Lane 3",
      x: 72, y: 72, status: "Resolved", priority: "High",
      reportedBy: priya._id, assignedTo: rajan._id,
      date: "2026-04-15",
      description: "Major water pipe burst causing road flooding and water wastage for days.",
      upvotes: 27, comments: 8,
    },
    {
      title: "Broken bench in Central Park",
      category: "property", location: "Central Park, Sector 4",
      x: 45, y: 35, status: "Pending", priority: "Low",
      reportedBy: ravi._id, assignedTo: null,
      date: "2026-04-24",
      description: "Bench has sharp metal edges after vandalism. Injury risk, especially for children.",
      upvotes: 7, comments: 0,
    },
    {
      title: "Cracked road near hospital",
      category: "road", location: "Hospital Road, Sector 2",
      x: 30, y: 25, status: "Under Review", priority: "High",
      reportedBy: aryan._id, assignedTo: null,
      date: "2026-04-25",
      description: "Multiple deep cracks on the road leading to the general hospital. Ambulances are affected.",
      upvotes: 41, comments: 7,
    },
    {
      title: "Drain overflowing after rain",
      category: "water", location: "Ring Road, Sector 9",
      x: 78, y: 48, status: "Pending", priority: "Medium",
      reportedBy: priya._id, assignedTo: null,
      date: "2026-04-26",
      description: "Storm drain is clogged causing overflow onto the main road after every rainfall.",
      upvotes: 22, comments: 3,
    },
  ];

  for (const i of ISSUES) {
    await Issue.create(i);
    console.log(`  + [${i.status.padEnd(13)}] ${i.title}`);
  }

  console.log("\n✓ Seeding complete.");
  console.log("\nDemo accounts you can use:");
  console.log("  Citizen   : usman@email.com         / pass123");
  console.log("  Citizen   : aryan@email.com         / pass123");
  console.log("  Citizen   : priya@email.com         / pass123");
  console.log("  Authority : commissioner@civis.gov  / admin123");
  console.log("  Official  : faiq@civis.gov          / off123");
  console.log("  Official  : suresh@civis.gov        / off123");
  console.log("  Official  : deepak@civis.gov        / off123");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
