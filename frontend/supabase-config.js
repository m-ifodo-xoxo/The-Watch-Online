const SUPABASE_URL = "https://rinxprinsbpaiwxudwee.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJpbnhwcmluc2JwYWl3eHVkd2VlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NjYwMTIsImV4cCI6MjEwNDA0MjAxMn0.RBIerMgCiy3T3nsHmO8dK7qr4Qs2JkPBVu8KUJGhi-I";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);
