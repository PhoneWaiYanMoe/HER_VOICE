import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, cleanup, configured, makeUser, seedPost, visitor, type TestUser } from "./helpers";

/** Saving (HUB-4, LRN-2), account deletion (ME-3) and retention (DATA-3). */
(configured ? describe : describe.skip)("Saved items, delete account, retention", () => {
  let member: TestUser;
  let other: TestUser;
  let publishedOrg: string;
  let hiddenOrg: string;
  const prefix = `rls-test-org-acct-${Date.now()}`;

  const addOrg = async (published: boolean) => {
    const { data, error } = await admin()
      .from("organizations")
      .insert({ name: `${prefix}-${published}`, published })
      .select("id")
      .single();
    if (error) throw error;
    return data.id;
  };

  beforeAll(async () => {
    [member, other] = await Promise.all([makeUser(), makeUser()]);
    [publishedOrg, hiddenOrg] = await Promise.all([addOrg(true), addOrg(false)]);
  });
  afterAll(async () => {
    await admin().from("organizations").delete().like("name", "rls-test-org-acct-%");
    await cleanup();
  });

  it("a member saves a published entry and only sees their own list", async () => {
    const { error } = await member.client.from("saved_items").insert({ item_type: "org", item_id: publishedOrg });
    expect(error).toBeNull();
    const mine = await member.client.from("saved_items").select("member_id, item_id");
    expect(mine.data).toEqual([{ member_id: member.id, item_id: publishedOrg }]);
    const theirs = await other.client.from("saved_items").select("item_id");
    expect(theirs.data).toEqual([]);
  });

  it("saving twice, an unpublished entry or a made-up id is rejected", async () => {
    const twice = await member.client.from("saved_items").insert({ item_type: "org", item_id: publishedOrg });
    expect(twice.error?.code).toBe("23505");
    const hidden = await member.client.from("saved_items").insert({ item_type: "org", item_id: hiddenOrg });
    expect(hidden.error?.code).toBe("HV008");
    const fake = await member.client.from("saved_items").insert({ item_type: "article", item_id: randomUUID() });
    expect(fake.error?.code).toBe("HV008");
  });

  it("visitors cannot save, and nobody can save into someone else's list", async () => {
    const anon = await visitor().from("saved_items").insert({ item_type: "org", item_id: publishedOrg });
    expect(anon.error).not.toBeNull();
    const forged = await other.client
      .from("saved_items")
      .insert({ member_id: member.id, item_type: "org", item_id: publishedOrg } as never);
    expect(forged.error).not.toBeNull();
  });

  it("deleting an entry removes it from saved lists", async () => {
    const orgId = await addOrg(true);
    await other.client.from("saved_items").insert({ item_type: "org", item_id: orgId });
    await admin().from("organizations").delete().eq("id", orgId);
    const left = await admin().from("saved_items").select("item_id").eq("item_id", orgId);
    expect(left.data).toEqual([]);
  });

  it("touch_last_seen refreshes an old timestamp", async () => {
    const old = new Date(Date.now() - 3 * 86_400_000).toISOString();
    await admin().from("profiles").update({ last_seen_at: old }).eq("id", other.id);
    const { error } = await other.client.rpc("touch_last_seen");
    expect(error).toBeNull();
    const { data } = await admin().from("profiles").select("last_seen_at").eq("id", other.id).single();
    expect(Date.now() - new Date(data!.last_seen_at).getTime()).toBeLessThan(60_000);
  });

  it("delete_account (keep posts) anonymises published posts and removes everything else", async () => {
    const user = await makeUser();
    const published = await seedPost(user.id, "published");
    const pending = await seedPost(user.id, "pending");
    await user.client.from("saved_items").insert({ item_type: "org", item_id: publishedOrg });

    const { error } = await user.client.rpc("delete_account", { p_keep_posts: true });
    expect(error).toBeNull();

    const db = admin();
    const kept = await db.from("posts").select("author_id, status").eq("id", published).single();
    expect(kept.data).toEqual({ author_id: null, status: "published" });
    expect((await db.from("posts").select("id").eq("id", pending)).data).toEqual([]);
    expect((await db.from("profiles").select("id").eq("id", user.id)).data).toEqual([]);
    expect((await db.from("saved_items").select("item_id").eq("member_id", user.id)).data).toEqual([]);
    const authUser = await db.auth.admin.getUserById(user.id);
    expect(authUser.data.user).toBeNull();
    await db.from("posts").delete().eq("id", published);
  });

  it("delete_account (default) deletes the posts too", async () => {
    const user = await makeUser();
    const published = await seedPost(user.id, "published");
    const { error } = await user.client.rpc("delete_account", {});
    expect(error).toBeNull();
    expect((await admin().from("posts").select("id").eq("id", published)).data).toEqual([]);
  });

  it("staff accounts cannot delete themselves", async () => {
    const mod = await makeUser({ role: "moderator" });
    const { error } = await mod.client.rpc("delete_account", {});
    expect(error?.code).toBe("HV009");
  });

  it("only the server can run the purge, and it keeps recent content", async () => {
    const asMember = await member.client.rpc("purge_expired");
    expect(asMember.error).not.toBeNull();

    const db = admin();
    const oldRemoved = await seedPost(other.id, "removed");
    const recentRemoved = await seedPost(other.id, "removed");
    const longAgo = new Date(Date.now() - 31 * 86_400_000).toISOString();
    await db.from("posts").update({ moderated_at: longAgo, created_at: longAgo }).eq("id", oldRemoved);
    await db.from("posts").update({ moderated_at: new Date().toISOString() }).eq("id", recentRemoved);
    const inactive = await makeUser();
    await db
      .from("profiles")
      .update({ last_seen_at: new Date(Date.now() - 400 * 86_400_000).toISOString() })
      .eq("id", inactive.id);

    const { error } = await db.rpc("purge_expired");
    expect(error).toBeNull();
    expect((await db.from("posts").select("id").eq("id", oldRemoved)).data).toEqual([]);
    expect((await db.from("posts").select("id").eq("id", recentRemoved)).data).toHaveLength(1);
    expect((await db.from("profiles").select("id").eq("id", inactive.id)).data).toEqual([]);
    expect((await db.from("profiles").select("id").eq("id", other.id)).data).toHaveLength(1);
  });
});
