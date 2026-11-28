import Register from "@/features/auth/Register";

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const { invite_token } = await searchParams;

  return <Register inviteToken={typeof invite_token === "string" ? invite_token : undefined} />;
}
