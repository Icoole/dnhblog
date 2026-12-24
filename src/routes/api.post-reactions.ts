import { createFileRoute } from "@tanstack/react-router";
import { getCookie, setCookie } from "@tanstack/react-start/server";
import { z } from "zod";

const readerCookieName = "daffodils-reader";
const reactionTypes = ["inspired", "love", "insightful", "encouraged"] as const;
type ReactionType = (typeof reactionTypes)[number];

const reactionRequestSchema = z.object({
  postId: z.string().uuid(),
  reactionType: z.enum(reactionTypes),
}).strict();

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const encoder = new TextEncoder();

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

async function getSigningKey() {
  const secret = process.env["REACTION_COOKIE_SECRET"];
  if (!secret || secret.length < 32) throw new Error("Reaction signing is not configured.");
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signReaderId(readerId: string) {
  const signature = await crypto.subtle.sign("HMAC", await getSigningKey(), encoder.encode(readerId));
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function decodeSignature(value: string) {
  if (!/^[0-9a-f]{64}$/i.test(value)) return null;
  const bytes = new Uint8Array(value.length / 2);
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  }
  return bytes;
}

async function verifyReaderCookie(value: string | undefined) {
  if (!value) return null;
  const [readerId, encodedSignature, ...extra] = value.split(".");
  if (!readerId || !encodedSignature || extra.length > 0 || !uuidPattern.test(readerId)) return null;
  const signature = decodeSignature(encodedSignature);
  if (!signature) return null;
  const verified = await crypto.subtle.verify(
    "HMAC",
    await getSigningKey(),
    signature,
    encoder.encode(readerId),
  );
  return verified ? readerId : null;
}

async function getOrCreateReaderId() {
  const existingId = await verifyReaderCookie(getCookie(readerCookieName));
  if (existingId) return existingId;

  const readerId = crypto.randomUUID();
  const signature = await signReaderId(readerId);
  setCookie(readerCookieName, `${readerId}.${signature}`, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return readerId;
}

function isReactionType(value: string): value is ReactionType {
  return reactionTypes.some((reactionType) => reactionType === value);
}

export const Route = createFileRoute("/api/post-reactions")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const postId = url.searchParams.get("postId");
        if (!postId || !uuidPattern.test(postId)) return jsonResponse({ error: "Invalid post." }, 400);

        try {
          const readerId = await getOrCreateReaderId();
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: countRows, error: countError } = await supabaseAdmin.rpc(
            "get_post_reaction_counts",
            { requested_post_id: postId },
          );
          if (countError) return jsonResponse({ error: "Reaction totals are unavailable." }, 500);
          if (!countRows?.length) return jsonResponse({ error: "Post not found." }, 404);

          const counts: Record<ReactionType, number> = {
            inspired: 0,
            love: 0,
            insightful: 0,
            encouraged: 0,
          };
          for (const row of countRows) {
            if (isReactionType(row.reaction_type)) counts[row.reaction_type] = row.reaction_count;
          }

          const { data: ownReaction, error: ownReactionError } = await supabaseAdmin
            .from("post_reactions")
            .select("reaction_type")
            .eq("post_id", postId)
            .eq("client_id", readerId)
            .maybeSingle();
          if (ownReactionError) return jsonResponse({ error: "Reaction totals are unavailable." }, 500);

          return jsonResponse({
            counts,
            selected: ownReaction && isReactionType(ownReaction.reaction_type) ? ownReaction.reaction_type : null,
          });
        } catch {
          return jsonResponse({ error: "Reaction totals are unavailable." }, 500);
        }
      },
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (!origin || origin !== new URL(request.url).origin) {
          return jsonResponse({ error: "Request not allowed." }, 403);
        }

        const contentLength = Number(request.headers.get("content-length") ?? 0);
        if (contentLength > 1024) return jsonResponse({ error: "Invalid reaction." }, 413);
        const body = await request.text();
        if (body.length > 1024) return jsonResponse({ error: "Invalid reaction." }, 413);

        let payload: unknown;
        try {
          payload = JSON.parse(body);
        } catch {
          return jsonResponse({ error: "Invalid reaction." }, 400);
        }
        const parsed = reactionRequestSchema.safeParse(payload);
        if (!parsed.success) return jsonResponse({ error: "Invalid reaction." }, 400);

        try {
          const readerId = await verifyReaderCookie(getCookie(readerCookieName));
          if (!readerId) return jsonResponse({ error: "Please refresh the post and try again." }, 403);

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: post, error: postError } = await supabaseAdmin
            .from("posts")
            .select("id")
            .eq("id", parsed.data.postId)
            .eq("published", true)
            .lte("published_at", new Date().toISOString())
            .maybeSingle();
          if (postError) return jsonResponse({ error: "Your reaction could not be saved." }, 500);
          if (!post) return jsonResponse({ error: "Post not found." }, 404);

          const { error: saveError } = await supabaseAdmin.from("post_reactions").upsert(
            {
              post_id: parsed.data.postId,
              client_id: readerId,
              reaction_type: parsed.data.reactionType,
            },
            { onConflict: "post_id,client_id" },
          );
          if (saveError) return jsonResponse({ error: "Your reaction could not be saved." }, 500);
          return jsonResponse({ ok: true });
        } catch {
          return jsonResponse({ error: "Your reaction could not be saved." }, 500);
        }
      },
    },
  },
});