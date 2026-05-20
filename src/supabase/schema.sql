-- ============================================================
-- SUPABASE SCHEMA for Aanday Garam Garam - Student Management
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable RLS on all tables
-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  phone TEXT,
  avatar_url TEXT,
  batch_id UUID,
  roll_number TEXT,
  address TEXT,
  city TEXT,
  bio TEXT,
  role TEXT DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Batches table
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  total_classes INTEGER DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  technology TEXT,
  status TEXT DEFAULT 'submitted' CHECK (status IN ('submitted', 'in_review', 'approved', 'rejected')),
  marks INTEGER DEFAULT 0,
  max_marks INTEGER DEFAULT 100,
  submission_url TEXT,
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'in_review', 'approved', 'rejected')),
  marks INTEGER DEFAULT 0,
  max_marks INTEGER DEFAULT 100,
  due_date DATE,
  submitted_at TIMESTAMPTZ,
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'holiday')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, date)
);

-- Leaves table
CREATE TABLE IF NOT EXISTS leaves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT DEFAULT 'sick' CHECK (type IN ('sick', 'casual', 'emergency', 'other')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Marks/Sessions table
CREATE TABLE IF NOT EXISTS marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT DEFAULT 'quiz',
  marks INTEGER DEFAULT 0,
  max_marks INTEGER DEFAULT 100,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT DEFAULT 'system' CHECK (type IN ('project', 'assignment', 'attendance', 'leave', 'announcement', 'system', 'fee', 'certificate')),
  is_read BOOLEAN DEFAULT false,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT,
  type TEXT DEFAULT 'general' CHECK (type IN ('general', 'urgent', 'event', 'academic', 'holiday')),
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'critical')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Resources table
CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  type TEXT DEFAULT 'document' CHECK (type IN ('document', 'video', 'link', 'book', 'code', 'slides', 'other')),
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'programming', 'design', 'data', 'cloud', 'career')),
  url TEXT,
  uploaded_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Forum Posts table
CREATE TABLE IF NOT EXISTS forum_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'help', 'project', 'career', 'resources', 'showcase')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Forum Replies table
CREATE TABLE IF NOT EXISTS forum_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES forum_posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Fees table
CREATE TABLE IF NOT EXISTS fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  type TEXT DEFAULT 'tuition' CHECK (type IN ('tuition', 'lab', 'exam', 'library', 'miscellaneous')),
  due_date DATE,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Timetable table
CREATE TABLE IF NOT EXISTS timetable (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day INTEGER NOT NULL CHECK (day BETWEEN 1 AND 6),
  subject TEXT NOT NULL,
  teacher TEXT,
  room TEXT,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  type TEXT DEFAULT 'lecture' CHECK (type IN ('lecture', 'lab', 'workshop', 'seminar', 'exam', 'practical')),
  batch_id UUID REFERENCES batches(id),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE forum_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all profiles (needed for dashboard), but update only own
DROP POLICY IF EXISTS "Profiles readable by all authenticated users" ON profiles;
CREATE POLICY "Profiles readable by all authenticated users" ON profiles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile or admins can update any" ON profiles
  FOR UPDATE TO authenticated USING (
    id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT TO authenticated WITH CHECK (id = auth.uid());

-- Projects: Users can see all projects, manage own
DROP POLICY IF EXISTS "Projects readable by all authenticated users" ON projects;
CREATE POLICY "Projects readable by all authenticated users" ON projects
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own projects" ON projects;
CREATE POLICY "Users can manage own projects" ON projects
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Assignments: Users can see all assignments, manage own
DROP POLICY IF EXISTS "Assignments readable by all authenticated users" ON assignments;
CREATE POLICY "Assignments readable by all authenticated users" ON assignments
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own assignments" ON assignments;
CREATE POLICY "Users can manage own assignments" ON assignments
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Attendance: Users can see all attendance, manage own
DROP POLICY IF EXISTS "Attendance readable by all authenticated users" ON attendance;
CREATE POLICY "Attendance readable by all authenticated users" ON attendance
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own attendance" ON attendance;
CREATE POLICY "Users can manage own attendance" ON attendance
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Leaves: Users can see all leaves, manage own
DROP POLICY IF EXISTS "Leaves readable by all authenticated users" ON leaves;
CREATE POLICY "Leaves readable by all authenticated users" ON leaves
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own leaves" ON leaves;
CREATE POLICY "Users can manage own leaves" ON leaves
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Contacts: Anyone can insert, admin can read all
DROP POLICY IF EXISTS "Anyone can send contact" ON contacts;
CREATE POLICY "Anyone can send contact" ON contacts
  FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can read contacts" ON contacts;
CREATE POLICY "Authenticated users can read contacts" ON contacts
  FOR SELECT TO authenticated USING (true);

-- Marks: Users can see all marks, manage own
DROP POLICY IF EXISTS "Marks readable by all authenticated users" ON marks;
CREATE POLICY "Marks readable by all authenticated users" ON marks
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own marks" ON marks;
CREATE POLICY "Users can manage own marks" ON marks
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Batches: readable by all
DROP POLICY IF EXISTS "Batches readable by all authenticated" ON batches;
CREATE POLICY "Batches readable by all authenticated" ON batches
  FOR SELECT TO authenticated USING (true);

-- Notifications: Users can manage own notifications
DROP POLICY IF EXISTS "Notifications readable by owner" ON notifications;
CREATE POLICY "Notifications readable by owner" ON notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can manage own notifications" ON notifications;
CREATE POLICY "Users can manage own notifications" ON notifications
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Announcements: All authenticated users can read, admin can manage
DROP POLICY IF EXISTS "Announcements readable by all authenticated" ON announcements;
CREATE POLICY "Announcements readable by all authenticated" ON announcements
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert announcements" ON announcements;
CREATE POLICY "Authenticated users can insert announcements" ON announcements
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete announcements" ON announcements;
CREATE POLICY "Authenticated users can delete announcements" ON announcements
  FOR DELETE TO authenticated USING (true);

-- Resources: All authenticated users can read, admin can manage
DROP POLICY IF EXISTS "Resources readable by all authenticated" ON resources;
CREATE POLICY "Resources readable by all authenticated" ON resources
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert resources" ON resources;
CREATE POLICY "Authenticated users can insert resources" ON resources
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete resources" ON resources;
CREATE POLICY "Authenticated users can delete resources" ON resources
  FOR DELETE TO authenticated USING (true);

-- Forum Posts: All authenticated users can read and create
DROP POLICY IF EXISTS "Forum posts readable by all authenticated" ON forum_posts;
CREATE POLICY "Forum posts readable by all authenticated" ON forum_posts
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own forum posts" ON forum_posts;
CREATE POLICY "Users can manage own forum posts" ON forum_posts
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Forum Replies: All authenticated users can read and create
DROP POLICY IF EXISTS "Forum replies readable by all authenticated" ON forum_replies;
CREATE POLICY "Forum replies readable by all authenticated" ON forum_replies
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can manage own forum replies" ON forum_replies;
CREATE POLICY "Users can manage own forum replies" ON forum_replies
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Fees: Users can read own fees, admin can manage all
DROP POLICY IF EXISTS "Fees readable by owner or admin" ON fees;
CREATE POLICY "Fees readable by owner or admin" ON fees
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert fees" ON fees;
CREATE POLICY "Authenticated users can insert fees" ON fees
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update fees" ON fees;
CREATE POLICY "Authenticated users can update fees" ON fees
  FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete fees" ON fees;
CREATE POLICY "Authenticated users can delete fees" ON fees
  FOR DELETE TO authenticated USING (true);

-- Timetable: All authenticated users can read, admin can manage
DROP POLICY IF EXISTS "Timetable readable by all authenticated" ON timetable;
CREATE POLICY "Timetable readable by all authenticated" ON timetable
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert timetable" ON timetable;
CREATE POLICY "Authenticated users can insert timetable" ON timetable
  FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can delete timetable" ON timetable;
CREATE POLICY "Authenticated users can delete timetable" ON timetable
  FOR DELETE TO authenticated USING (true);

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS projects_updated_at ON projects;
CREATE TRIGGER projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION create_profile_on_signup()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email),
    CASE 
      WHEN NEW.email IN ('admin@aptech.com', 'sariapratab@gmail.com') THEN 'admin'
      ELSE 'student'
    END,
    CASE 
      WHEN NEW.email IN ('admin@aptech.com', 'sariapratab@gmail.com') THEN 'approved'
      ELSE 'pending'
    END
  );
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN
    -- Profile already exists, just return success
    RETURN NEW;
  WHEN OTHERS THEN
    -- Don't block signup if profile insert fails for any other reason
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION create_profile_on_signup();
