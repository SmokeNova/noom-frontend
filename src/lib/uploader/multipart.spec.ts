import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { uploadErrorMessage } from "./multipart";

describe("uploadErrorMessage", () => {
  it("keeps a legacy byte-quota response out of the product language", () => {
    const message = uploadErrorMessage(
      new ApiError(
        409,
        "quota_storage_exceeded",
        "This recording exceeds your storage quota.",
      ),
    );

    expect(message).toBe(
      "That recording is too large to upload. Try a shorter take or a lower quality.",
    );
    expect(message).not.toMatch(/storage|quota|mb/i);
  });
});
