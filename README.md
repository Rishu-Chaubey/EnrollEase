# EnrollEase

A modern, full-stack course enrollment platform built with React and Supabase. It provides dedicated Student and Admin experiences, secure authentication, real-time dashboards, and smooth, responsive animations.

Live Demo: https://enroll-ease.netlify.app/

## Table of Contents
- About
- Features
- Tech Stack
- Architecture
- Screens and Flows
- Getting Started
- Environment Variables
- Database Schema
- Row-Level Security (RLS) and RPC
- Development Scripts
- Deployment
- Troubleshooting
- Roadmap
- Contributing
- License
- Acknowledgments

## About
EnrollEase streamlines course discovery and enrollment for learners while giving administrators clear tools for creating courses and managing enrollments. It focuses on clarity, speed, and a delightful UX with motion and micro-interactions.

## Features
- Authentication and profiles with role-aware UI states
- Course catalog with search, details, publish/draft states
- Student dashboard: enrollments list, status indicators, timestamps
- Admin dashboard: course CRUD, publish toggle, enrollment activation/deactivation, removal
- Real-time feel via efficient queries and optimistic updates
- Smooth UI with animations and accessible components
- Mobile ready; best visual experience on desktop/laptop

## Tech Stack
- Frontend: React, Vite, Framer Motion, Tailwind (or CSS modules if applicable)
- Backend: Supabase (Postgres, Auth)
- Data Access: supabase-js
- Hosting: Netlify for the web app

## Architecture
- React SPA with modular pages and components
- Supabase client initialized once and imported across modules
- Database tables: courses, enrollments, optional profiles
- RPC function to fetch enrollments joined with user info
- RLS policies to ensure principals can only access authorized rows

## Screens and Flows
- Landing/Dashboard:
  - Top stats cards: total courses, enrollments for selected course, active students
- Course Management (Admin):
  - Create, edit, publish/unpublish courses
  - Filter and search by status and text
- Enrollment Sidebar (Admin):
  - View students in a course with status chips and timestamps
  - Activate/Deactivate enrollment status
  - Remove enrollment
- Student (if applicable):
  - Browse courses, enroll, view personal enrollments

## Getting Started
Prerequisites:
- Node 18+ and npm
- A Supabase project (URL and anon/public key)

Clone and install:
- git clone https://github.com/Rishu-Chaubey/EnrollEase.git
- cd EnrollEase
- npm install

Start dev server:
- npm run dev
- Open the printed local URL (Vite default: http://localhost:5173)

## Environment Variables
Create a .env.local file in the project root:
- VITE_SUPABASE_URL=YOUR_SUPABASE_URL
- VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_ANON_KEY

Supabase client (example src/supabaseClient.js):
- import { createClient } from '@supabase/supabase-js'
- export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)

## Database Schema
Tables (minimum viable):
- courses
  - id uuid primary key default gen_random_uuid()
  - title text not null
  - description text
  - is_published boolean default false
  - created_by uuid not null
  - start_date date
  - end_date date
  - faculty_name text
  - max_enrollments integer
  - created_at timestamptz default now()
- enrollments
  - id uuid primary key default gen_random_uuid()
  - course_id uuid not null references courses(id)
  - student_id uuid not null
  - status text check (status in ('active','cancelled')) default 'active'
  - created_at timestamptz default now()
- profiles (optional)
  - id uuid primary key (same as auth.users.id)
  - additional profile fields as needed

## Row-Level Security (RLS) and RPC
RLS policies (examples):
- courses: allow SELECT where created_by = auth.uid()
- enrollments: allow SELECT/UPDATE/DELETE where enrollments.course_id belongs to a course created_by auth.uid()

RPC function (used by Admin enrollment sidebar):
- get_enrollments_with_users(course_uuid uuid)
  - returns id, course_id, student_id, status, created_at, student_email, student_name
  - joins enrollments with auth.users to pull email and optional display name from metadata
  - created as SECURITY DEFINER, with execute granted to authenticated

Note: If a profiles table is present, join by profiles.id = enrollments.student_id and coalesce name from profiles or auth.users metadata.

## Development Scripts
- npm run dev — start development server
- npm run build — production build
- npm run preview — preview production build locally

## Deployment
Netlify:
- Connect the GitHub repo
- Environment variables:
  - VITE_SUPABASE_URL
  - VITE_SUPABASE_PUBLISHABLE_KEY
- Build command: npm run build
- Publish directory: dist

Supabase:
- Apply schema, RPC, and RLS policies in the SQL editor
- Verify client keys are read-only (anon/public)

## Troubleshooting
- Function return type error when updating RPC:
  - Drop the existing function by exact signature before recreating
- “Column does not exist” errors on profiles:
  - Join profiles using id (same as auth.users.id) or remove the join and rely on auth.users metadata
- Update/Delete blocked:
  - Ensure UPDATE and DELETE RLS policies exist in addition to SELECT
- Empty results:
  - Confirm created_by matches auth.uid() for the logged-in admin

## Roadmap
- Enrollment self-service for students
- Course media assets and storage
- Email/notification integration
- Instructor role and multi-tenant orgs
- Payments and checkout
- Advanced analytics

## Contributing
- Fork the repository
- Create a feature branch
- Commit following clear messages
- Open a pull request with screenshots and a short description
- Ensure build passes locally (npm run build)

## License
MIT. See LICENSE file.

## Acknowledgments
- Supabase docs and examples for React integration
- The open-source community for patterns and guidance

Notes
- This README assumes your current stack (React + Supabase) and the flows visible in your code and demo.
- If the repository structure differs (e.g., Next.js or different directories), adapt the “Project Structure” references accordingly.

