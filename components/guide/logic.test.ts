import { describe, expect, test } from "bun:test";
import { MEMORIES, approval, authorize, evaluate, queue, roleActions, runSteps, visible } from "./logic";

describe("permissions", () => {
  test("roles inherit downwards only", () => {
    expect(roleActions("admin")).toContain("delete");
    expect(roleActions("member")).not.toContain("delete");
  });
  test("a member cannot touch a teammate's record", () => {
    expect(evaluate("member", "read", "team_deal").result).toBe("deny");
    expect(evaluate("manager", "read", "team_deal").result).toBe("allow");
    expect(evaluate("manager", "read", "other_team_deal").result).toBe("deny");
  });
  test("the assistant's own limit beats an admin", () => {
    expect(evaluate("admin", "connect", "billing").result).toBe("deny");
  });
  test("outward actions wait for a person, and denial stops early", () => {
    expect(evaluate("member", "send", "own_deal").result).toBe("approval");
    expect(evaluate("member", "delete", "own_deal").checks).toHaveLength(3);
  });
});

describe("tenants and the two checks", () => {
  test("one person, two workspaces, different answers", () => {
    expect(authorize("sam", "acme", "read", "team_deal").retrieval).toBe(false);
    expect(authorize("sam", "globex", "read", "team_deal").decision.result).toBe("allow");
    expect(authorize("mo", "globex", "read", "own_deal").decision.result).toBe("deny");
  });
  test("being able to read is not being able to act", () => {
    const d = authorize("mo", "acme", "connect", "team_deal");
    expect(d.retrieval).toBe(true);
    expect(d.decision.result).toBe("deny");
  });
});

describe("queue", () => {
  test("backs up past capacity and then turns work away", () => {
    expect(queue(6, 4).depth).toBe(0);
    expect(queue(20, 4).depth).toBeGreaterThan(0);
    expect(queue(200, 4).turnedAway).toBeGreaterThan(0);
    expect(queue(20, 16).depth).toBe(0);
  });
});

describe("memory", () => {
  const shared = { user: "sam", workspace: "acme", session: "s1", direct: false };
  const seen = (req: typeof shared) => MEMORIES.filter((m) => visible(m, req).pass).map((m) => m.namespace);
  test("personal notes stay out of shared rooms", () => {
    expect(seen(shared)).not.toContain("ws/acme/user/sam");
    expect(seen({ ...shared, direct: true })).toContain("ws/acme/user/sam");
  });
  test("another tenant is never searched", () => {
    expect(seen(shared)).not.toContain("ws/globex/shared");
    expect(seen({ ...shared, user: "kim", direct: true })).not.toContain("ws/acme/user/sam");
  });
});

describe("runs and approvals", () => {
  test("every path has the thirteen stages", () => {
    for (const path of ["normal", "approval", "failure"] as const) expect(runSteps(path)).toHaveLength(13);
  });
  test("an approved call runs once", () => {
    expect(approval(approval("waiting", "approve"), "resume")).toBe("done");
    expect(approval("done", "resume")).toBe("done");
  });
  test("changing or expiring a call cancels the yes", () => {
    expect(approval(approval("waiting", "approve"), "change")).toBe("invalid");
    expect(approval("expired", "approve")).toBe("expired");
    expect(approval("rejected", "resume")).toBe("rejected");
  });
});
