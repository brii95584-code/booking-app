import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(path) {
  if (!existsSync(path)) return {};
  const content = readFileSync(path, "utf-8");
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .reduce((acc, line) => {
      const [key, ...rest] = line.split("=");
      acc[key.trim()] = rest.join("=").trim();
      return acc;
    }, {});
}

const env = loadEnvFile(new URL("../.env", import.meta.url).pathname);
const supabaseUrl = process.env.SUPABASE_URL || env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing SUPABASE_URL and/or SUPABASE_ANON_KEY environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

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

async function run() {
  console.log("Seeding Supabase auth users with anon key...");

  for (const user of users) {
    const { data, error } = await supabase.auth.signUp({
      email: user.email,
      password: user.password,
      options: {
        data: {
          full_name: user.full_name,
          user_type: user.user_type,
        },
      },
    });

    if (error) {
      if (error.message?.toLowerCase().includes("already exists") || error.message?.toLowerCase().includes("duplicate")) {
        console.log(`Already exists: ${user.email}`);
        continue;
      }
      console.error(`Failed to create ${user.email}:`, error.message || error);
      process.exit(1);
    }

    console.log(`Created user: ${user.email}`);
    if (data.user) {
      console.log(`  id: ${data.user.id}`);
    }
  }

  console.log("Done seeding users.");
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
