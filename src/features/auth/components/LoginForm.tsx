import { Button, PasswordInput, TextInput } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { LoginCredentials } from "../auth.types";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(7, "Password must be at least 7 characters long"),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSubmit: (data: LoginCredentials) => void;
  isPending: boolean;
}

export const LoginForm = ({ onSubmit, isPending }: LoginFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <TextInput
        label="Email"
        placeholder="your@email.com"
        {...register("email")}
        error={errors.email?.message}
        classNames={{ input: "focus:border-blue-500" }}
      />
      <PasswordInput
        label="Password"
        placeholder="Your password"
        {...register("password")}
        error={errors.password?.message}
        classNames={{ input: "focus:border-blue-500" }}
      />
      <Button type="submit" loading={isPending} fullWidth className="mt-2">
        Sign in
      </Button>
    </form>
  );
};
