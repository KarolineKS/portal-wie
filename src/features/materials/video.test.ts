import { describe, expect, it } from "vitest";
import { isMeetRoomLink, videoEmbedUrl } from "./video";

describe("videoEmbedUrl", () => {
  it.each([
    [
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    ["https://youtu.be/dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ"],
    [
      "https://www.youtube.com/live/dQw4w9WgXcQ",
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    ],
    [
      "https://drive.google.com/file/d/1AbC_def-123456/view?usp=sharing",
      "https://drive.google.com/file/d/1AbC_def-123456/preview",
    ],
    ["https://vimeo.com/123456789", "https://player.vimeo.com/video/123456789"],
    // Gravações do Meet ficam no Drive e chegam em vários formatos
    [
      "https://drive.google.com/file/d/1AbC_def-123456/view?usp=drive_link",
      "https://drive.google.com/file/d/1AbC_def-123456/preview",
    ],
    [
      "https://drive.google.com/open?id=1AbC_def-123456",
      "https://drive.google.com/file/d/1AbC_def-123456/preview",
    ],
    [
      "https://drive.google.com/uc?id=1AbC_def-123456&export=download",
      "https://drive.google.com/file/d/1AbC_def-123456/preview",
    ],
    [
      "https://drive.google.com/a/ufpel.edu.br/file/d/1AbC_def-123456/view",
      "https://drive.google.com/file/d/1AbC_def-123456/preview",
    ],
  ])("%s", (input, expected) => {
    expect(videoEmbedUrl(input)).toBe(expected);
  });

  it("recusa outros sites e ids estranhos", () => {
    expect(videoEmbedUrl("https://meet.google.com/abc")).toBeNull();
    expect(videoEmbedUrl("https://youtube.com/watch?v=<script>")).toBeNull();
    expect(videoEmbedUrl("https://youtube.com.evil.io/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(videoEmbedUrl("não é url")).toBeNull();
  });
});

describe("isMeetRoomLink", () => {
  it("reconhece o link da sala do Meet", () => {
    expect(isMeetRoomLink("https://meet.google.com/abc-defg-hij")).toBe(true);
    expect(isMeetRoomLink("https://drive.google.com/file/d/1AbC_def-123456/view")).toBe(false);
  });
});
