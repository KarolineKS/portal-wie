import { describe, expect, it } from "vitest";
import { videoEmbedUrl } from "./video";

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
