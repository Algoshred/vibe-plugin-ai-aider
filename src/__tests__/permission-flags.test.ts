import { describe, expect, it } from "bun:test";

const { createPlugin, permissionFlags } = await import("../index.js");

describe("aider permissionFlags (BOFF-25846)", () => {
  it("plan → --chat-mode ask (no auto-apply)", () => {
    expect(permissionFlags("plan")).toEqual(["--chat-mode", "ask"]);
  });

  it("fullAuto → --yes-always", () => {
    expect(permissionFlags("fullAuto")).toEqual(["--yes-always"]);
  });

  it("acceptEdits → no flag", () => {
    expect(permissionFlags("acceptEdits")).toEqual([]);
  });

  it("undefined / unknown → acceptEdits (no --yes-always)", () => {
    expect(permissionFlags(undefined)).toEqual([]);
    expect(permissionFlags("bogus" as never)).toEqual([]);
  });

  it("declares supportedPermissionModes for CLI and rejects unknown modes", async () => {
    const plugin = createPlugin({ name: "test", dataDir: "/tmp" });
    const provider = plugin.providers!.ai!;

    expect(provider.getSupportedPermissionModes?.()).toEqual([
      "plan",
      "acceptEdits",
      "fullAuto",
    ]);
    expect(provider.getSupportedPermissionModes?.("cli")).toEqual([
      "plan",
      "acceptEdits",
      "fullAuto",
    ]);
    expect(provider.getSupportedPermissionModes?.("sdk")).toEqual([]);
    expect(provider.getCapabilities?.().supportedPermissionModes).toEqual([
      "plan",
      "acceptEdits",
      "fullAuto",
    ]);

    await expect(
      provider.createSession({
        name: "bad",
        agentType: "aider",
        permissionMode: "yolo" as never,
      }),
    ).rejects.toThrow(/does not support permissionMode/i);
  });
});
