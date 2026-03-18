/**
 * Seed script: Creates an admin user + sample events
 * Run: node scripts/seed.js
 */
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/campus-hub';

const sampleEvents = [
  {
    title: 'Tech Fest 2026: AI & The Future',
    description: 'Join us for a full-day exploration of AI, machine learning, and emerging technologies. Featuring keynote speakers from top tech companies, hands-on workshops, and a hackathon with prizes worth $5000.\n\nWhether you\'re a seasoned developer or just starting your tech journey, Tech Fest has something for everyone. Network with industry professionals, showcase your projects, and get inspired.',
    shortDescription: 'A full-day AI and emerging tech festival with workshops, keynotes, and a $5000 hackathon.',
    category: 'Tech',
    date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
    location: { venue: 'Engineering Auditorium', address: 'Block C, Main Campus' },
    capacity: 200,
    registeredCount: 145,
    category: 'Tech',
    tags: ['AI', 'Machine Learning', 'Hackathon', 'Networking'],
    isFeatured: true,
    isPublished: true,
    registrationDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Cultural Night: Colors of the World',
    description: 'An evening celebrating the rich diversity of our campus community. Students from over 30 countries will present traditional dances, music performances, food stalls, and cultural exhibits.\n\nCome dressed in traditional attire or simply come to learn and celebrate. This is one of our most beloved annual events!',
    shortDescription: 'Celebrating campus diversity with food, dances, and performances from 30+ countries.',
    category: 'Cultural',
    date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    location: { venue: 'University Amphitheater', address: 'Central Campus' },
    capacity: 500,
    registeredCount: 320,
    tags: ['Culture', 'Diversity', 'Food', 'Performance'],
    isFeatured: true,
    isPublished: true,
  },
  {
    title: 'Resume & Interview Workshop',
    description: 'Prepare yourself for the job market! This workshop covers crafting an ATS-friendly resume, mastering behavioral interviews, and building your LinkedIn profile.\n\nAttendees will get personalized resume feedback from HR professionals from partner companies. Limited spots available.',
    shortDescription: 'Get your resume reviewed and learn interview skills from real HR professionals.',
    category: 'Career',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    location: { venue: 'Business School, Room 201', address: 'Block A' },
    capacity: 50,
    registeredCount: 47,
    tags: ['Career', 'Resume', 'Internship', 'Job Hunt'],
    isPublished: true,
    registrationDeadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
  },
  {
    title: 'Inter-College Basketball Tournament',
    description: 'The annual 3-on-3 basketball tournament is back! Teams of 3 compete across 5 colleges for the championship trophy and cash prize.\n\nRegister your team or come support your college. Food and beverages available at the venue.',
    shortDescription: 'Annual 3-on-3 basketball tournament across 5 colleges. Register your team!',
    category: 'Sports',
    date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    location: { venue: 'Indoor Sports Complex', address: 'Sports Block' },
    capacity: 120,
    registeredCount: 60,
    tags: ['Basketball', 'Sports', 'Tournament', 'Competition'],
    isPublished: true,
  },
  {
    title: 'Python for Data Science Workshop',
    description: 'A hands-on 3-hour workshop covering Python fundamentals applied to data analysis. Topics include Pandas, NumPy, Matplotlib, and a capstone mini-project.\n\nBring your laptop with Anaconda pre-installed. All skill levels welcome.',
    shortDescription: 'Hands-on Python data science workshop. Pandas, NumPy, Matplotlib — bring your laptop!',
    category: 'Workshop',
    date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    location: { venue: 'Computer Lab 3', address: 'IT Block, Second Floor' },
    capacity: 40,
    registeredCount: 40,
    tags: ['Python', 'Data Science', 'Programming', 'Workshop'],
    isPublished: true,
  },
  {
    title: 'Guest Lecture: Entrepreneurship in the Digital Age',
    description: 'We\'re hosting the founder of a successful EdTech startup for an intimate fireside chat. Learn about their journey from college student to CEO, raising funding, building teams, and scaling a product.\n\nQ&A session follows the talk.',
    shortDescription: 'Fireside chat with a successful EdTech startup founder. Q&A included.',
    category: 'Academic',
    date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
    location: { venue: 'Seminar Hall B', address: 'Admin Block' },
    capacity: 150,
    registeredCount: 89,
    tags: ['Entrepreneurship', 'Startup', 'Guest Lecture', 'Business'],
    isPublished: true,
  },
];

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Event.deleteMany({});
  console.log('Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@campushub.edu',
    password: 'admin123',
    role: 'admin',
    department: 'Administration',
  });
  console.log('Admin created: admin@campushub.edu / admin123');

  // Create student
  await User.create({
    name: 'Jane Student',
    email: 'student@campushub.edu',
    password: 'student123',
    role: 'student',
    department: 'Computer Science',
    year: 2,
  });
  console.log('Student created: student@campushub.edu / student123');

  // Create events
  const eventsWithOrganizer = sampleEvents.map((e) => ({ ...e, organizer: admin._id }));
  await Event.insertMany(eventsWithOrganizer);
  console.log(`Created ${sampleEvents.length} sample events`);

  console.log('\n✅ Seed complete!');
  process.exit(0);
};

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
