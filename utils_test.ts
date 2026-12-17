import { assertEquals } from "std/assert/mod.ts";
import {
  getDidFromUri,
  getEmbedImages,
  getEmbedVideo,
  toUTCString,
  uriToPostLink,
} from "./utils.ts";

Deno.test("getDidFromUri", () => {
  const src = "at://did:plc:user/app.bsky.feed.post/rkey";
  const expected = "did:plc:user";
  assertEquals(getDidFromUri(src), expected);
});

Deno.test("toUTCString", () => {
  const src = "2023-01-23T01:23:45.678Z";
  const expected = "Mon, 23 Jan 2023 01:23:45 GMT";
  assertEquals(toUTCString(src), expected);
});

Deno.test("uriToPostLink", () => {
  const src = "at://did:plc:user/app.bsky.feed.post/rkey";

  // usePsky = false
  const expectedBsky = "https://bsky.app/profile/did:plc:user/post/rkey";
  assertEquals(uriToPostLink(src, false), expectedBsky);

  // usePsky = true
  const expectedPsky = "https://psky.app/profile/did:plc:user/post/rkey";
  assertEquals(uriToPostLink(src, true), expectedPsky);
});

Deno.test("getEmbedImages supports gallery embeds", () => {
  const items = Array.from({ length: 5 }, (_, index) => ({
    $type: "app.bsky.embed.gallery#viewImage",
    thumbnail: `https://cdn.example/${index}-thumb.jpg`,
    fullsize: `https://cdn.example/${index}.jpg`,
    alt: `image ${index}`,
  }));
  const images = getEmbedImages({
    $type: "app.bsky.embed.gallery#view",
    items,
  });

  assertEquals(images.length, 5);
  assertEquals(images[4], {
    thumb: "https://cdn.example/4-thumb.jpg",
    fullsize: "https://cdn.example/4.jpg",
    alt: "image 4",
  });
});

Deno.test("getEmbedImages supports legacy and wrapped image embeds", () => {
  const images = getEmbedImages({
    $type: "app.bsky.embed.recordWithMedia#view",
    media: {
      $type: "app.bsky.embed.images#view",
      images: [{
        thumb: "https://cdn.example/thumb.jpg",
        fullsize: "https://cdn.example/full.jpg",
        alt: "legacy image",
      }],
    },
  });

  assertEquals(images, [{
    thumb: "https://cdn.example/thumb.jpg",
    fullsize: "https://cdn.example/full.jpg",
    alt: "legacy image",
  }]);
});

Deno.test("getEmbedVideo supports video embeds", () => {
  assertEquals(
    getEmbedVideo({
      $type: "app.bsky.embed.video#view",
      playlist: "https://video.bsky.app/watch/did:plc:user/cid/playlist.m3u8",
      thumbnail: "https://video.bsky.app/watch/did:plc:user/cid/thumbnail.jpg",
      alt: "video description",
    }),
    {
      playlist: "https://video.bsky.app/watch/did:plc:user/cid/playlist.m3u8",
      thumbnail: "https://video.bsky.app/watch/did:plc:user/cid/thumbnail.jpg",
      alt: "video description",
    },
  );
});

Deno.test("getEmbedVideo supports video in record-with-media embeds", () => {
  assertEquals(
    getEmbedVideo({
      $type: "app.bsky.embed.recordWithMedia#view",
      media: {
        $type: "app.bsky.embed.video#view",
        playlist: "https://video.bsky.app/playlist.m3u8",
      },
    }),
    { playlist: "https://video.bsky.app/playlist.m3u8" },
  );
});
