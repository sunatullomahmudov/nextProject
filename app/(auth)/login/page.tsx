import Login from "@/features/auth/Login";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { invite_token } = await searchParams;

  return <Login inviteToken={typeof invite_token === "string" ? invite_token : undefined} />;
}
