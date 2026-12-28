// Creates a staff login: npm run staff:create -- <email> <moderator|admin>
//
// Use it for the first admin (there is no admin yet who could add staff in the
// app). After that, admins add staff in /staff/team. Prints a temporary
// password once; nothing is stored here. Needs .env.local with the secret key.
// The role is set with the service role, so it is not in the audit log; later
// role changes made in the app are.
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const [email, role = "moderator"] = process.argv.slice(2);
if (!email || !/^\S+@\S+\.\S+$/.test(email) || !["moderator", "admin"].includes(role)) {
  console.error("Usage: npm run staff:create -- <email> <moderator|admin>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.");
  process.exit(1);
}

const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
const password = randomBytes(15).toString("base64url");
const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
if (error) {
  console.error("Could not create the account:", error.message);
  process.exit(1);
}
const { error: roleError } = await db.from("profiles").update({ role, trust: "trusted" }).eq("id", data.user.id);
if (roleError) {
  await db.auth.admin.deleteUser(data.user.id);
  console.error("Could not set the role:", roleError.message);
  process.exit(1);
}

console.log(`Created ${role} ${email}`);
console.log(`Temporary password (shown once): ${password}`);
console.log("Sign in at /staff/login." + (role === "admin" ? " You'll set up 2FA on first sign-in." : ""));
