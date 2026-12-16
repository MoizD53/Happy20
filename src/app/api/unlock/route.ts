import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";

const UNLOCK_COOKIE = "rudraa_archive_unlocked";

function getExpectedPasscode(): string {
  return (process.env.BIRTHDAY_PASSCODE ?? "17122006").trim();
}

function safeCompare(input: string, expected: string): boolean {
  const inputBuf = Buffer.from(input, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (inputBuf.length !== expectedBuf.length) {
    return false;
  }
  return timingSafeEqual(inputBuf, expectedBuf);
}

export async function GET(request: NextRequest) {
  const isUnlocked = request.cookies.get(UNLOCK_COOKIE)?.value === "1";
  return NextResponse.json({ unlocked: isUnlocked });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { code?: unknown };
    const code = typeof body.code === "string" ? body.code.trim() : "";

    if (!code) {
      return NextResponse.json(
        { unlocked: false, message: "Please enter your birthday code." },
        { status: 400 }
      );
    }

    const expected = getExpectedPasscode();
    const valid = safeCompare(code, expected);

    if (!valid) {
      return NextResponse.json(
        {
          unlocked: false,
          message: "Hmm... that's not quite it. Try again, birthday girl.",
        },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ unlocked: true });
    response.cookies.delete(UNLOCK_COOKIE);

    return response;
  } catch {
    return NextResponse.json(
      { unlocked: false, message: "Unable to verify the code right now." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ unlocked: false });
  response.cookies.delete(UNLOCK_COOKIE);
  return response;
}
