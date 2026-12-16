import Link from "next/link";

export default function NoApplicationFound() {
  return (
    <div>
      This application doesn&apos;t exist. Go back to list of applications{" "}
      <Link className="underline text-blue-500" href="/applications">
        here
      </Link>
    </div>
  );
}
