"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { registerLocalUser } from "@/services/local-auth";
import { useAuthStore } from "@/store/auth-store";
import { validateRegistration } from "@/lib/auth-rules";
import type { RegisterValues } from "@/lib/auth-rules";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";

function safeNext(value: string | null): string {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const [values, setValues] = useState<RegisterValues>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<
    Partial<Record<keyof RegisterValues, boolean>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validateRegistration(values);

  const register = useMutation({
    mutationFn: () =>
      registerLocalUser({
        name: values.name,
        email: values.email,
        password: values.password,
      }),
    onSuccess: (session) => {
      setSession(session);
      router.push(safeNext(searchParams.get("next")));
    },
  });

  const errorFor = (field: keyof RegisterValues) =>
    touched[field] || submitted ? errors[field] : undefined;
  const markTouched = (field: keyof RegisterValues) =>
    setTouched((previous) => ({ ...previous, [field]: true }));
  const update = (field: keyof RegisterValues) => (value: string) =>
    setValues((previous) => ({ ...previous, [field]: value }));

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;
    register.mutate();
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center p-4">
      <h1 className="mb-1 text-2xl font-bold">Create your account</h1>
      <p className="mb-6 text-sm text-gray-600">
        This is a demo store. Your account is saved only in this browser.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <FormField
          id="reg-name"
          label="Full name"
          autoComplete="name"
          value={values.name}
          error={errorFor("name")}
          onChange={update("name")}
          onBlur={() => markTouched("name")}
        />
        <FormField
          id="reg-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={values.email}
          error={errorFor("email")}
          onChange={update("email")}
          onBlur={() => markTouched("email")}
        />
        <FormField
          id="reg-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          error={errorFor("password")}
          onChange={update("password")}
          onBlur={() => markTouched("password")}
        />
        <FormField
          id="reg-confirm"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          error={errorFor("confirmPassword")}
          onChange={update("confirmPassword")}
          onBlur={() => markTouched("confirmPassword")}
        />

        {register.isError && (
          <p role="alert" className="text-sm text-red-600">
            {register.error.message}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={register.isPending}>
          {register.isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
