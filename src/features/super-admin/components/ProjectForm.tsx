import { Button, TextInput, Textarea, Stack, Switch } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AdminProject } from "../super-admin.types";

const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string(),
  isActive: z.boolean(),
});

type ProjectFormData = {
  name: string;
  description: string;
  isActive: boolean;
};

interface ProjectFormProps {
  initialValues?: Partial<AdminProject>;
  onSubmit: (data: ProjectFormData) => void;
  isPending: boolean;
  isEdit?: boolean;
}

export const ProjectForm = ({
  initialValues,
  onSubmit,
  isPending,
  isEdit,
}: ProjectFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: initialValues?.name || "",
      description: initialValues?.description || "",
      isActive: initialValues?.isActive ?? true,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack gap="md">
        <TextInput
          label="Project Name"
          placeholder="Project Alpha"
          required
          {...register("name")}
          error={errors.name?.message}
        />
        <Textarea
          label="Description"
          placeholder="Brief description of the project"
          {...register("description")}
          error={errors.description?.message}
        />
        <Switch label="Active" {...register("isActive")} />
        <Button type="submit" loading={isPending} fullWidth>
          {isEdit ? "Update Project" : "Create Project"}
        </Button>
      </Stack>
    </form>
  );
};
