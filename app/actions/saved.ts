"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getMember } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const savedSchema = z.object({
  item_type: z.enum(["org", "article"]),
  item_id: z.uuid(),
  saved: z.enum(["0", "1"]),
});

/** HUB-4 / LRN-2: save or unsave a Support Hub entry or an article. RLS keeps it to your own list. */
export async function toggleSaved(formData: FormData): Promise<void> {
  const parsed = savedSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return;
  const member = await getMember();
  if (!member) redirect("/start");

  const { item_type, item_id, saved } = parsed.data;
  const supabase = await createSupabaseServerClient();
  if (saved === "1") {
    await supabase.from("saved_items").delete().eq("item_type", item_type).eq("item_id", item_id);
  } else {
    // A duplicate (double tap) or an unpublished entry is rejected by the database; nothing to show.
    await supabase.from("saved_items").insert({ item_type, item_id });
  }
  revalidatePath("/hub");
  revalidatePath("/learn", "layout");
  revalidatePath("/me");
}
