import { Button, Checkbox, Select, Stack, Group, Text } from "@mantine/core";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAdminFormChoices } from "../api/useAdminFormChoices";
import { useState, useEffect } from "react";

const permissionSchema = z
  .object({
    userId: z.string().min(1, "User is required"),
    projectId: z.string().min(1, "Project is required"),
    isAdmin: z.boolean(),
    canManage: z.boolean(),
    isRead: z.boolean(),
    isCreate: z.boolean(),
    isUpdate: z.boolean(),
    isDelete: z.boolean(),
  })
  .refine((data) => data.isAdmin || data.isRead, {
    message: "User must at least have Read access if not an Admin",
    path: ["isRead"],
  });

type PermissionFormData = {
  userId: string;
  projectId: string;
  isAdmin: boolean;
  canManage: boolean;
  isRead: boolean;
  isCreate: boolean;
  isUpdate: boolean;
  isDelete: boolean;
};

interface PermissionFormProps {
  onSubmit: (data: PermissionFormData) => void;
  isPending: boolean;
}

export const PermissionForm = ({
  onSubmit,
  isPending,
}: PermissionFormProps) => {
  const [userSearch, setUserSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");

  const { usersChoicesQuery, projectsChoicesQuery } = useAdminFormChoices();

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PermissionFormData>({
    resolver: zodResolver(permissionSchema),
    defaultValues: {
      userId: "",
      projectId: "",
      isAdmin: false,
      canManage: false,
      isRead: true,
      isCreate: false,
      isUpdate: false,
      isDelete: false,
    },
  });

  const isAdmin = watch("isAdmin");

  // Sync admin permissions
  useEffect(() => {
    if (isAdmin) {
      setValue("isRead", true);
      setValue("isCreate", true);
      setValue("isUpdate", true);
      setValue("isDelete", true);
      setValue("canManage", true);
    }
  }, [isAdmin, setValue]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <Controller
          name="userId"
          control={control}
          render={({ field }) => (
            <Select
              label="User"
              placeholder="Select a user"
              data={
                usersChoicesQuery.data?.map((u) => ({
                  value: u.id,
                  label: u.email,
                })) || []
              }
              searchable
              onSearchChange={setUserSearch}
              searchValue={userSearch}
              required
              {...field}
              error={errors.userId?.message}
            />
          )}
        />

        <Controller
          name="projectId"
          control={control}
          render={({ field }) => (
            <Select
              label="Project"
              placeholder="Select a project"
              data={
                projectsChoicesQuery.data?.map((p) => ({
                  value: p.id,
                  label: p.name,
                })) || []
              }
              searchable
              onSearchChange={setProjectSearch}
              searchValue={projectSearch}
              required
              {...field}
              error={errors.projectId?.message}
            />
          )}
        />

        <Group grow>
          <Stack gap="xs">
            <Controller
              name="isAdmin"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Project Admin"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  {...field}
                />
              )}
            />
            <Controller
              name="canManage"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Can Manage"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  disabled={isAdmin}
                  {...field}
                />
              )}
            />
          </Stack>
          <Stack gap="xs">
            <Controller
              name="isRead"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Can Read"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  disabled={isAdmin}
                  {...field}
                />
              )}
            />
            <Controller
              name="isCreate"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Can Create"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  disabled={isAdmin}
                  {...field}
                />
              )}
            />
          </Stack>
          <Stack gap="xs">
            <Controller
              name="isUpdate"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Can Update"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  disabled={isAdmin}
                  {...field}
                />
              )}
            />
            <Controller
              name="isDelete"
              control={control}
              render={({ field: { value, onChange, ...field } }) => (
                <Checkbox
                  label="Can Delete"
                  checked={value}
                  onChange={(e) => onChange(e.currentTarget.checked)}
                  disabled={isAdmin}
                  {...field}
                />
              )}
            />
          </Stack>
        </Group>

        {errors.isRead && (
          <Text c="red" size="xs">
            {errors.isRead.message}
          </Text>
        )}

        <Button type="submit" loading={isPending} fullWidth className="mt-4">
          Grant Permission
        </Button>
      </Stack>
    </form>
  );
};
