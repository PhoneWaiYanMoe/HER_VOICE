import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, cleanup, configured, makeUser, seedPost, visitor, type TestUser } from "./helpers";

/**
 * Database security tests (DESIGN §5). Each one calls Supabase directly with a
 * member's own token, the way an attacker would, so the UI is not involved.
 */
(configured ? describe : describe.skip)("Row Level Security", () => {
  let alice: TestUser; // new member
  let bob: TestUser; // new member
  let tia: TestUser; // trusted member
  let mod: TestUser; // moderator

  beforeAll(async () => {
    [alice, bob, tia, mod] = await Promise.all([
      makeUser(),
      makeUser(),
      makeUser({ trust: "trusted" }),
      makeUser({ role: "moderator" }),
    ]);
  });
  afterAll(cleanup);

  describe("profiles", () => {
    it("are created automatically with an alias, as a new member", async () => {
      const { data } = await alice.client.from("profiles").select("alias, role, trust").single();
      expect(data?.alias).toMatch(/^(Linh|Mya) #\d{4,6}$/);
      expect(data?.role).toBe("member");
      expect(data?.trust).toBe("new");
    });

    it("are private: a member sees only their own row, a visitor none", async () => {
      const { data } = await alice.client.from("profiles").select("id");
      expect(data?.map((r) => r.id)).toEqual([alice.id]);
      const anon = await visitor().from("profiles").select("id");
      expect(anon.error?.code).toBe("42501");
    });

    it("expose only alias and avatar through public_profiles", async () => {
      const { data } = await visitor().from("public_profiles").select("*").eq("id", alice.id).single();
      expect(Object.keys(data ?? {}).sort()).toEqual(["alias", "avatar", "id"]);
    });

    it("cannot be promoted by the member themself", async () => {
      for (const change of [{ role: "admin" as const }, { trust: "trusted" as const }, { strikes: 0 }]) {
        const { error } = await alice.client.from("profiles").update(change).eq("id", alice.id);
        expect(error?.code).toBe("42501");
      }
      const avatar = await alice.client.from("profiles").update({ avatar: "mya" }).eq("id", alice.id);
      expect(avatar.error).toBeNull();
    });
  });

  describe("posting (MOD-1)", () => {
    it("a new member's post is pending, whatever the client sends", async () => {
      const forged = await alice.client
        .from("posts")
        .insert({ body: "hello", tag: "share", lang: "en", status: "published" })
        .select();
      expect(forged.error?.code).toBe("42501"); // status is not a writable column

      const { data, error } = await alice.client
        .from("posts")
        .insert({ body: "My first post", tag: "share", lang: "en" })
        .select("status, author_id, urgent")
        .single();
      expect(error).toBeNull();
      expect(data).toEqual({ status: "pending", author_id: alice.id, urgent: false });
    });

    it("cannot be written under someone else's name", async () => {
      const { error } = await alice.client
        .from("posts")
        .insert({ body: "spoof", tag: "share", lang: "en", author_id: bob.id })
        .select();
      expect(error?.code).toBe("42501");
    });

    it("a trusted member publishes directly", async () => {
      const { data } = await tia.client
        .from("posts")
        .insert({ body: "Trusted post", tag: "support", lang: "vi" })
        .select("status")
        .single();
      expect(data?.status).toBe("published");
    });

    it("an urgent disclosure is flagged and held for review, even from a trusted member (MOD-7)", async () => {
      const { data } = await tia.client
        .from("posts")
        .insert({ body: "I think he will KILL ME tonight", tag: "safety", lang: "en" })
        .select("status, urgent")
        .single();
      expect(data).toEqual({ status: "pending", urgent: true });

      const vi = await tia.client
        .from("posts")
        .insert({ body: "Anh ấy nói sẽ giết tôi", tag: "safety", lang: "vi" })
        .select("urgent")
        .single();
      expect(vi.data?.urgent).toBe(true);
    });

    it("members cannot edit posts or change status", async () => {
      const id = await seedPost(alice.id, "pending");
      const { error } = await alice.client.from("posts").update({ status: "published" }).eq("id", id);
      expect(error?.code).toBe("42501");
    });

    it("visitors cannot post", async () => {
      const { error } = await visitor().from("posts").insert({ body: "x", tag: "share", lang: "en" });
      expect(error?.code).toBe("42501");
    });

    it("rate limits posts per hour (NFR-7)", async () => {
      const member = await makeUser();
      const results = [];
      for (let i = 0; i < 6; i++) {
        results.push(await member.client.from("posts").insert({ body: `post ${i}`, tag: "share", lang: "en" }));
      }
      expect(results.slice(0, 5).every((r) => r.error === null)).toBe(true);
      expect(results[5].error?.code).toBe("HV004");
    });
  });

  describe("reading (SS-8)", () => {
    it("pending, hidden and removed posts are invisible to others, visible to the author and staff", async () => {
      const ids = await Promise.all(
        (["pending", "hidden", "removed"] as const).map((status) => seedPost(alice.id, status)),
      );
      const published = await seedPost(alice.id, "published");

      for (const reader of [bob.client, visitor()]) {
        const { data } = await reader
          .from("posts")
          .select("id")
          .in("id", [...ids, published]);
        expect(data?.map((r) => r.id)).toEqual([published]);
      }
      const own = await alice.client.from("posts").select("id").in("id", ids);
      expect(own.data).toHaveLength(3);
      const staff = await mod.client.from("posts").select("id").in("id", ids);
      expect(staff.data).toHaveLength(3);
    });
  });

  describe("replies (SS-3)", () => {
    it("are allowed only on published top-level posts", async () => {
      const pending = await seedPost(bob.id, "pending");
      const bad = await alice.client.from("posts").insert({ parent_id: pending, body: "hi", lang: "en" });
      expect(bad.error?.code).toBe("HV003");

      const published = await seedPost(bob.id, "published");
      const reply = await seedPost(bob.id, "published", published);
      const nested = await alice.client.from("posts").insert({ parent_id: reply, body: "hi", lang: "en" });
      expect(nested.error?.code).toBe("HV003");

      const ok = await tia.client
        .from("posts")
        .insert({ parent_id: published, body: "You are not alone", lang: "en" })
        .select("status, tag")
        .single();
      expect(ok.data).toEqual({ status: "published", tag: null });
    });
  });

  describe("reports (SS-6, MOD-2)", () => {
    it("cannot target your own post, or an unpublished one", async () => {
      const own = await seedPost(alice.id, "published");
      expect((await alice.client.from("reports").insert({ post_id: own, reason: "spam" })).error?.code).toBe("HV006");
      const pending = await seedPost(bob.id, "pending");
      expect((await alice.client.from("reports").insert({ post_id: pending, reason: "spam" })).error?.code).toBe(
        "HV005",
      );
    });

    it("one report per person per item, and nobody but staff can read them", async () => {
      const post = await seedPost(bob.id, "published");
      expect((await alice.client.from("reports").insert({ post_id: post, reason: "spam" })).error).toBeNull();
      expect((await alice.client.from("reports").insert({ post_id: post, reason: "other" })).error?.code).toBe("23505");
      expect((await alice.client.from("reports").select("id")).data).toEqual([]);
      expect((await mod.client.from("reports").select("id").eq("post_id", post)).data).toHaveLength(1);
    });

    it("three reports hide the post automatically", async () => {
      const post = await seedPost(bob.id, "published");
      const reporters = [alice, tia, await makeUser()];
      for (const r of reporters) await r.client.from("reports").insert({ post_id: post, reason: "hate_harassment" });

      const { data } = await admin().from("posts").select("status, report_count").eq("id", post).single();
      expect(data).toEqual({ status: "hidden", report_count: 3 });
      expect((await visitor().from("posts").select("id").eq("id", post)).data).toEqual([]);
    });
  });

  describe("deleting your own content (SS-7)", () => {
    it("removes it for everyone but staff, and only the author can do it", async () => {
      const post = await seedPost(alice.id, "published");
      const notMine = await bob.client.rpc("delete_my_post", { p_post_id: post });
      expect(notMine.error?.code).toBe("HV007");

      expect((await alice.client.rpc("delete_my_post", { p_post_id: post })).error).toBeNull();
      for (const reader of [alice.client, bob.client, visitor()]) {
        expect((await reader.from("posts").select("id").eq("id", post)).data).toEqual([]);
      }
      expect((await mod.client.from("posts").select("status").eq("id", post).single()).data?.status).toBe("removed");
    });
  });

  describe("staff-only data", () => {
    it("members cannot read settings, danger phrases or the audit log", async () => {
      for (const table of ["settings", "danger_phrases", "audit_log"] as const) {
        expect((await alice.client.from(table).select("*")).data).toEqual([]);
      }
      expect((await mod.client.from("settings").select("key")).data?.length).toBeGreaterThan(0);
    });

    it("a moderator (no 2FA, not admin) cannot edit Support Hub entries", async () => {
      const { error } = await mod.client.from("organizations").insert({ name: "Test org" });
      expect(error?.code).toBe("42501");
    });

    it("nobody can change or delete the audit log, not even the service role", async () => {
      const update = await admin().from("audit_log").update({ reason: "x" }).eq("id", -1);
      expect(update.error?.code).toBe("42501");
      const del = await admin().from("audit_log").delete().eq("id", -1);
      expect(del.error?.code).toBe("42501");
    });
  });
});
