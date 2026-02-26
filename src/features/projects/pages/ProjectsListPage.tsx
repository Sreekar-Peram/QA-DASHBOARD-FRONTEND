import {
  Title,
  Text,
  SimpleGrid,
  Card,
  Badge,
  Group,
  LoadingOverlay,
  Stack,
} from "@mantine/core";
import { useProjectPermissions } from "../hooks/useProjectPermissions";
import { IconFolder } from "@tabler/icons-react";

export const ProjectsListPage = () => {
  const { projects, isLoading } = useProjectPermissions();

  if (isLoading) return <LoadingOverlay visible />;

  return (
    <Stack gap="lg">
      <header>
        <Title order={2}>My Projects</Title>
        <Text c="dimmed" size="sm">
          Projects you have access to across the platform.
        </Text>
      </header>

      {projects?.length === 0 ? (
        <Card withBorder p="xl" radius="md" className="bg-white text-center">
          <Text c="dimmed">You don't have access to any projects yet.</Text>
        </Card>
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
          {projects?.map((project) => (
            <Card key={project.id} shadow="sm" p="lg" radius="md" withBorder>
              <Card.Section withBorder inheritPadding py="xs">
                <Group justify="space-between">
                  <Group gap="xs">
                    <IconFolder size={18} className="text-blue-500" />
                    <Text fw={500}>{project.projectName}</Text>
                  </Group>
                  <Badge
                    color={project.isActive ? "green" : "red"}
                    variant="light"
                  >
                    {project.isActive ? "Active" : "Inactive"}
                  </Badge>
                </Group>
              </Card.Section>

              <Text size="sm" c="dimmed" mt="md" lineClamp={2}>
                {project.projectDescription || "No description provided."}
              </Text>

              <Group mt="md" gap="xs">
                {project.projectPermissions[0]?.isAdmin && (
                  <Badge size="xs" color="blue">
                    Admin
                  </Badge>
                )}
                {project.projectPermissions[0]?.canManage && (
                  <Badge size="xs" color="cyan">
                    Manage
                  </Badge>
                )}
                {project.projectPermissions[0]?.isRead && (
                  <Badge size="xs" color="green">
                    Read
                  </Badge>
                )}
                {project.projectPermissions[0]?.isCreate && (
                  <Badge size="xs" color="green">
                    Create
                  </Badge>
                )}
                {project.projectPermissions[0]?.isUpdate && (
                  <Badge size="xs" color="green">
                    Update
                  </Badge>
                )}
                {project.projectPermissions[0]?.isDelete && (
                  <Badge size="xs" color="green">
                    Delete
                  </Badge>
                )}
              </Group>
            </Card>
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
};
