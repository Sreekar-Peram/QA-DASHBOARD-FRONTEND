import { Button, PasswordInput, TextInput, Stack, Switch } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminUser } from "../super-admin.types";

const userSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(7, "Password must be at least 7 characters long")
    .optional()
    .or(z.literal("")),
  firstName: z.string(),
  lastName: z.string(),
  isActive: z.boolean(),
});

type UserFormData = {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
};

interface UserFormProps {
  initialValues?: Partial<AdminUser>;
  onSubmit: (data: UserFormData) => void;
  isPending: boolean;
  isEdit?: boolean;
}

export const UserForm = ({
  initialValues,
  onSubmit,
  isPending,
  isEdit,
}: UserFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: initialValues?.email || "",
      password: "",
      firstName: initialValues?.firstName || "",
      lastName: initialValues?.lastName || "",
      isActive: initialValues?.isActive ?? true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <TextInput
          label="Email"
          placeholder="user@example.com"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        {!isEdit && (
          <PasswordInput
            label="Password"
            placeholder="Min 7 characters"
            required
            {...register("password")}
            error={errors.password?.message}
          />
        )}
        <TextInput
          label="First Name"
          placeholder="John"
          {...register("firstName")}
          error={errors.firstName?.message}
        />
        <TextInput
          label="Last Name"
          placeholder="Doe"
          {...register("lastName")}
          error={errors.lastName?.message}
        />
        <Switch label="Active" {...register("isActive")} />
        <Button type="submit" loading={isPending} fullWidth>
          {isEdit ? "Update User" : "Create User"}
        </Button>
      </Stack>
    </form>
  );
};
