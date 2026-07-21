import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const users = [
  {
    email: "customer@example.com",
    password: "customer123",
    full_name: "Customer Demo",
    user_type: "customer",
  },
  {
    email: "provider@example.com",
    password: "provider123",
    full_name: "Provider Demo",
    user_type: "provider",
  },
  {
    email: "admin@example.com",
    password: "admin123",
    full_name: "Admin Demo",
    user_type: "admin",
  },
];

async function seed() {
  console.log("Seeding Supabase auth users...");

  for (const user of users) {
    const { error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      user_metadata: {
        full_name: user.full_name,
        user_type: user.user_type,
      },
      email_confirm: true,
    });

    if (error) {
      if (error.message?.includes("already exists") || error.message?.includes("duplicate")) {
        console.log(`User already exists: ${user.email}`);
        continue;
      }
      console.error(`Failed to create ${user.email}:`, error.message || error);
      process.exit(1);
    }

    console.log(`Created user: ${user.email}`);
  }

  console.log("Supabase seeding complete.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
