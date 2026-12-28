import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, cleanup, configured, makeUser, seedPost, visitor, withTwoFactor, type TestUser } from "./helpers";

/** Staff actions (MOD-3…8): role checks, strikes, appeals and the audit log. */
(configured ? describe : describe.skip)("Moderation", () => {
  let member: TestUser;
  let other: TestUser;
  let mod: TestUser;
  let adminNo2fa: TestUser;
  let adminOk: TestUser;
  const orgName = `rls-test-org-${Date.now()}`;

  beforeAll(async () => {
    [member, other, mod, adminNo2fa, adminOk] = await Promise.all([
      makeUser(),
      makeUser(),
      makeUser({ role: "moderator" }),
      makeUser({ role: "admin" }),
      makeUser({ role: "admin" }).then(withTwoFactor),
    ]);
  });
  afterAll(async () => {
    await admin().from("organizations").delete().like("name", "rls-test-org-%");
    await cleanup();
  });

  const profile = async (id: string) =>
    (await admin().from("profiles").select("trust, approved_count, strikes, suspended_at").eq("id", id).single()).data!;
  const post = async (id: string) =>
    (await admin().from("posts").select("status, reject_reason, kept_private, report_count").eq("id", id).single())
      .data!;
  const auditFor = async (targetId: string) =>
    (await admin().from("audit_log").select("action, staff_id, reason").eq("target_id", targetId)).data ?? [];

  it("members cannot call staff actions", async () => {
    const id = await seedPost(other.id, "pending");
    for (const call of [
      member.client.rpc("mod_approve", { p_post_id: id }),
      member.client.rpc("mod_reject", { p_post_id: id, p_reason: "spam" }),
      member.client.rpc("mod_suspend", { p_member: other.id, p_reason: "x" }),
      member.client.rpc("staff_counts"),
    ]) {
      expect((await call).error?.code).toBe("HV100");
    }
    expect((await visitor().rpc("mod_approve", { p_post_id: id })).error?.code).toBe("42501");
    expect((await post(id)).status).toBe("pending");
  });

  it("approval publishes, is audited, and the third approval makes the author trusted (MOD-1, MOD-8)", async () => {
    const ids = await Promise.all([1, 2, 3].map(() => seedPost(member.id, "pending")));
    for (const [i, id] of ids.entries()) {
      expect((await mod.client.rpc("mod_approve", { p_post_id: id })).error).toBeNull();
      expect((await profile(member.id)).trust).toBe(i < 2 ? "new" : "trusted");
    }
    expect((await post(ids[0])).status).toBe("published");
    expect(await auditFor(ids[0])).toEqual([{ action: "approve", staff_id: mod.id, reason: null }]);

    // A decision can't be made twice.
    expect((await mod.client.rpc("mod_approve", { p_post_id: ids[0] })).error?.code).toBe("HV102");
  });

  it("strikes: 1 removes with a reason, 2 returns to pre-moderation, 3 suspends (MOD-5)", async () => {
    const victim = await makeUser({ trust: "trusted" });
    const ids = await Promise.all([1, 2, 3].map(() => seedPost(victim.id, "published")));

    await mod.client.rpc("mod_reject", { p_post_id: ids[0], p_reason: "spam", p_strike: true });
    expect(await post(ids[0])).toMatchObject({ status: "removed", reject_reason: "spam" });
    expect(await profile(victim.id)).toMatchObject({ strikes: 1, trust: "trusted", suspended_at: null });

    await mod.client.rpc("mod_reject", { p_post_id: ids[1], p_reason: "recruiting", p_strike: true });
    expect(await profile(victim.id)).toMatchObject({ strikes: 2, trust: "new", suspended_at: null });

    await mod.client.rpc("mod_reject", { p_post_id: ids[2], p_reason: "hate_harassment", p_strike: true });
    expect((await profile(victim.id)).suspended_at).not.toBeNull();

    // A suspended alias can't post.
    const blocked = await victim.client.from("posts").insert({ body: "hi", tag: "share", lang: "en" });
    expect(blocked.error?.code).toBe("HV002");
  });

  it("urgent disclosures can be kept private but never get a strike (MOD-7)", async () => {
    const { data } = await member.client
      .from("posts")
      .insert({ body: "I am in danger tonight", tag: "safety", lang: "en" })
      .select("id, urgent")
      .single();
    expect(data?.urgent).toBe(true);
    expect(
      (await mod.client.rpc("mod_reject", { p_post_id: data!.id, p_reason: "spam", p_strike: true })).error?.code,
    ).toBe("HV103");
    expect((await mod.client.rpc("mod_keep_private", { p_post_id: data!.id })).error).toBeNull();
    expect(await post(data!.id)).toMatchObject({ status: "removed", kept_private: true, reject_reason: null });
    // …and can't be appealed, because it isn't a violation.
    const appeal = await member.client.from("appeals").insert({ post_id: data!.id, message: "why?" });
    expect(appeal.error?.code).toBe("42501");
  });

  it("restore after reports resets the counter", async () => {
    const id = await seedPost(other.id, "hidden");
    await admin().from("posts").update({ report_count: 3 }).eq("id", id);
    expect((await mod.client.rpc("mod_restore", { p_post_id: id })).error).toBeNull();
    expect(await post(id)).toMatchObject({ status: "published", report_count: 0 });
  });

  it("appeals: once per decision; only an admin with 2FA resolves; overturning undoes the strike (MOD-6)", async () => {
    const author = await makeUser();
    const id = await seedPost(author.id, "pending");
    await mod.client.rpc("mod_reject", { p_post_id: id, p_reason: "fake_advice", p_strike: true });
    expect((await profile(author.id)).strikes).toBe(1);

    expect((await other.client.from("appeals").insert({ post_id: id, message: "not mine" })).error?.code).toBe("42501");
    const { data: appeal, error } = await author.client
      .from("appeals")
      .insert({ post_id: id, message: "This was from my own experience." })
      .select("id")
      .single();
    expect(error).toBeNull();
    expect((await author.client.from("appeals").insert({ post_id: id, message: "again" })).error?.code).toBe("23505");

    for (const notAllowed of [mod, adminNo2fa]) {
      const r = await notAllowed.client.rpc("admin_resolve_appeal", { p_appeal_id: appeal!.id, p_overturn: true });
      expect(r.error?.code).toBe("HV101");
    }
    const ok = await adminOk.client.rpc("admin_resolve_appeal", { p_appeal_id: appeal!.id, p_overturn: true });
    expect(ok.error).toBeNull();
    expect((await post(id)).status).toBe("published");
    expect((await profile(author.id)).strikes).toBe(0);
    expect((await auditFor(appeal!.id)).map((a) => a.action)).toEqual(["appeal_overturn"]);
  });

  it("content editing needs an admin with 2FA, and each change is audited", async () => {
    expect((await mod.client.from("organizations").insert({ name: orgName })).error?.code).toBe("42501");
    expect((await adminNo2fa.client.from("organizations").insert({ name: orgName })).error?.code).toBe("42501");

    const { data, error } = await adminOk.client.from("organizations").insert({ name: orgName }).select("id").single();
    expect(error).toBeNull();
    expect(await auditFor(data!.id)).toEqual([{ action: "insert", staff_id: adminOk.id, reason: null }]);
    // Drafts are not public.
    expect((await visitor().from("organizations").select("id").eq("id", data!.id)).data).toEqual([]);
  });

  it("roles: only an admin with 2FA can change them, never their own", async () => {
    expect((await mod.client.rpc("admin_set_role", { p_profile_id: member.id, p_role: "moderator" })).error?.code).toBe(
      "HV101",
    );
    expect(
      (await adminOk.client.rpc("admin_set_role", { p_profile_id: adminOk.id, p_role: "member" })).error?.code,
    ).toBe("HV104");
    expect(
      (await adminOk.client.rpc("admin_set_role", { p_profile_id: other.id, p_role: "moderator" })).error,
    ).toBeNull();
    expect((await other.client.rpc("staff_counts")).error).toBeNull();
  });

  it("only an admin with 2FA reads the audit log", async () => {
    expect((await mod.client.from("audit_log").select("id").limit(1)).data).toEqual([]);
    expect((await adminNo2fa.client.from("audit_log").select("id").limit(1)).data).toEqual([]);
    expect((await adminOk.client.from("audit_log").select("id").limit(1)).data).toHaveLength(1);
  });
});
