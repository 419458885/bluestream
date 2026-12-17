export function toUTCString(dateString?: string) {
  if (!dateString) {
    return "";
  }
  return (new Date(dateString)).toUTCString();
}

export function getDidFromUri(uri: string) {
  return uri.replace(/^at:\/\//, "").replace(
    /\/app\.bsky\.feed.*$/,
    "",
  );
}

export function uriToPostLink(uri: string, usePsky: boolean) {
  const origin = usePsky ? "psky.app" : "bsky.app";
  return `https://${origin}/profile/${
    uri.replace(/^at:\/\//, "").replace(
      /app\.bsky\.feed\./,
      "",
    )
  }`;
}

export interface EmbedImage {
  thumb: string;
  fullsize: string;
  alt: string;
}

export interface EmbedVideo {
  playlist: string;
  thumbnail?: string;
  alt?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object";
}

function getImage(
  value: unknown,
  thumbnailKey: "thumb" | "thumbnail",
): EmbedImage | undefined {
  if (
    !isRecord(value) ||
    typeof value[thumbnailKey] !== "string" ||
    typeof value.fullsize !== "string" ||
    typeof value.alt !== "string"
  ) {
    return undefined;
  }
  return {
    thumb: value[thumbnailKey],
    fullsize: value.fullsize,
    alt: value.alt,
  };
}

export function getEmbedImages(embed: unknown): EmbedImage[] {
  if (!isRecord(embed)) return [];

  if (isRecord(embed.media)) {
    return getEmbedImages(embed.media);
  }

  const images = Array.isArray(embed.images)
    ? embed.images.map((image) => getImage(image, "thumb"))
    : Array.isArray(embed.items)
    ? embed.items.map((image) => getImage(image, "thumbnail"))
    : [];

  return images.filter((image): image is EmbedImage => image !== undefined);
}

export function getEmbedVideo(embed: unknown): EmbedVideo | undefined {
  if (!isRecord(embed)) return undefined;

  if (isRecord(embed.media)) {
    return getEmbedVideo(embed.media);
  }

  if (typeof embed.playlist !== "string") return undefined;

  return {
    playlist: embed.playlist,
    ...(typeof embed.thumbnail === "string" && {
      thumbnail: embed.thumbnail,
    }),
    ...(typeof embed.alt === "string" && { alt: embed.alt }),
  };
}
