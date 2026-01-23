import { createClient } from "~/lib/server";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import {
  type ActionFunctionArgs,
  Link,
  redirect,
  useFetcher,
  useSearchParams,
} from "react-router";
import { useState } from "react";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { supabase } = createClient(request);

  const url = new URL(request.url);
  const origin = url.origin;

  const formData = await request.formData();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const repeatPassword = formData.get("repeat-password") as string;
  const name = formData.get("name") as string;
  const studentNumber = formData.get("student-number") as string;
  const gender = formData.get("gender") as string;
  const wave = formData.get("wave") as string;
  const phone = formData.get("phone") as string;

  if (!password) {
    return {
      error: "Password is required",
    };
  }

  if (password !== repeatPassword) {
    return { error: "Passwords do not match" };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/boards`,
      data: {
        name,
        student_number: studentNumber,
        gender,
        wave: Number(wave),
        phone_number: phone,
      },
    },
  });

  if (error) {
    console.error("Error signing up:", error);
    return { error: error.message };
  }

  return redirect("/sign-up?success");
};

export default function SignUp() {
  const fetcher = useFetcher<typeof action>();
  const [searchParams] = useSearchParams();

  const success = !!searchParams.has("success");
  const error = fetcher.data?.error;
  const loading = fetcher.state === "submitting";

  const [gender, setGender] = useState("");

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          {success ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">
                  Thank you for signing up!
                </CardTitle>
                <CardDescription>Check your email to confirm</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  You have successfully signed up. Please check your email to
                  confirm your account before signing in.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Sign up</CardTitle>
                <CardDescription>Create a new account</CardDescription>
              </CardHeader>
              <CardContent>
                <fetcher.Form method="post">
                  <div className="flex flex-col gap-6">
                    <div className="grid gap-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="m@example.com"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <div className="flex items-center">
                        <Label htmlFor="password">Password</Label>
                      </div>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <div className="flex items-center">
                        <Label htmlFor="repeat-password">Repeat Password</Label>
                      </div>
                      <Input
                        id="repeat-password"
                        name="repeat-password"
                        type="password"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Your name"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="student-number">Student Number</Label>
                      <Input
                        id="student-number"
                        name="student-number"
                        type="text"
                        placeholder="Your student number"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Select value={gender} onValueChange={setGender}>
                        <SelectTrigger aria-invalid id="gender">
                          <SelectValue placeholder="Select a gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        name="gender"
                        type="hidden"
                        value={gender}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="wave">Wave Number</Label>
                      <Input
                        id="wave"
                        name="wave"
                        type="number"
                        placeholder="31"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="010-1234-5678"
                        required
                      />
                    </div>
                    {error && <p className="text-sm text-red-500">{error}</p>}
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? "Creating an account..." : "Sign up"}
                    </Button>
                  </div>
                  <div className="mt-4 text-center text-sm">
                    Already have an account?{" "}
                    <Link to="/login" className="underline underline-offset-4">
                      Login
                    </Link>
                  </div>
                </fetcher.Form>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
