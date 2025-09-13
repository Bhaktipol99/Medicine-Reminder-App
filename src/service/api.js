import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://oljswwmuxpdsqdipuszl.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sanN3d211eHBkc3FkaXB1c3psIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYzOTMyMjEsImV4cCI6MjA3MTk2OTIyMX0.slRLpM7dfi6_w89ceFhpHgI81nHMwbg8MUARbEhIMgc";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

let currentUser = supabase.auth.getUser()?.data?.user || null;

supabase.auth.onAuthStateChange((_event, session) => {
  currentUser = session?.user || null;
});

// Register user
export const signUpUser = async (email, password, name) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
      emailRedirectTo: "http://localhost:3000/login" // optional
    }
  });
  return { data, error };
};

// Login user
export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (!error) currentUser = data.user;
  return { data, error };
};

// Logout user
export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  currentUser = null;
  return error;
};

export const getCurrentUserSync = () => currentUser;
// Get current logged-in user
export const getCurrentUser = async () => {
  const { data } = await supabase.auth.getUser();
  return data?.user || null;
};


export const addReminder = async (title, description, time) => {
  const user = await getCurrentUser();
  if (!user) return { error: "User not logged in" };

  const { data, error } = await supabase.from("reminders").insert([
    {
      user_id: user.id,
      title,
      description,
      time,
    },
  ]);
  return { data, error };
};

export const markAsTaken = async (id) => {
  const user = await getCurrentUser();
  if (!user) return { error: "User not logged in" };

  const { data, error } = await supabase
    .from("reminders")
    .update({ taken: true })
    .eq("id", id)
    .eq("user_id", user.id);

  return { data, error };
};

export const getReminders = async () => {
  const user = await getCurrentUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from("reminders")
    .select("*")
    .eq("user_id", user.id)
    .order("time", { ascending: true });

  if (error) {
    console.error("Error fetching reminders:", error);
    return [];
  }

  return Array.isArray(data) ? data : [];
};
// ✅ Update reminder (e.g. mark as taken or update details)
export const updateReminder = async (id, updatedData) => {
  const { data, error } = await supabase
    .from("reminders")
    .update(updatedData)
    .eq("id", id);

  if (error) {
    console.error("Error updating reminder:", error.message);
    return null;
  }
  return data;
};