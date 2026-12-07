import { afterEach, beforeEach, expect, test, vi } from "vitest";
import * as nodeCrypto from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";

vi.mock("node:crypto", async (importOriginal) => {
    const actual = await importOriginal<typeof import("node:crypto")>();
    return { ...actual, timingSafeEqual: vi.fn(actual.timingSafeEqual) };
});

import { validateBearerToken } from "../src/auth";

const send = vi.fn();

function run(authorization: string) {
    const request = { headers: { authorization } } as unknown as FastifyRequest;
    const reply = { send } as unknown as FastifyReply;
    return validateBearerToken(request, reply);
}

beforeEach(() => {
    process.env.API_KEY = "s3cret-key";
    send.mockClear();
    vi.mocked(nodeCrypto.timingSafeEqual).mockClear();
});

afterEach(() => {
    delete process.env.API_KEY;
});

test("accepts the correct API key", async () => {
    await run("Bearer s3cret-key");
    expect(send).not.toHaveBeenCalled();
});

test("rejects a wrong key of the same length", async () => {
    await run("Bearer s3cret-kex");
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
});

test("rejects a key of a different length without throwing", async () => {
    await run("Bearer short");
    expect(send).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
});

test("compares the key with crypto.timingSafeEqual", async () => {
    await run("Bearer s3cret-key");
    expect(nodeCrypto.timingSafeEqual).toHaveBeenCalledTimes(1);
});
