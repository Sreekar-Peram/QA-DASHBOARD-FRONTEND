import {
  Table,
  Button,
  Group,
  Title,
  Text,
  Badge,
  ActionIcon,
  Modal,
  Stack,
  LoadingOverlay,
  Box,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconTrash, IconPlus, IconFolder } from "@tabler/icons-react";
import { useAdminProjects } from "../api/useAdminProjects";
import { ProjectForm } from "../components/ProjectForm";

export const ProjectsPage = () => {
  const { projectsQuery, createProjectMutation, deleteProjectMutation } =
    useAdminProjects();
  const [opened, { open, close }] = useDisclosure(false);

  const handleCreateProject = (data: any) => {
    createProjectMutation.mutate(data, {
      onSuccess: () => {
        close();
      },
    });
  };

  const handleDeleteProject = (projectId: string) => {
    if (window.confirm("Are you sure you want to delete this project?")) {
      deleteProjectMutation.mutate(projectId);
    }
  };

  if (projectsQuery.isLoading) return <LoadingOverlay visible />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <Box>
          <Title order={2}>Projects Management</Title>
          <Text c="dimmed" size="sm">
            Manage platform-wide projects and their active status.
          </Text>
        </Box>
        <Button leftSection={<IconPlus size={16} />} onClick={open}>
          Create Project
        </Button>
      </Group>

      <Box pos="relative">
        <LoadingOverlay
          visible={projectsQuery.isRefetching}
          overlayProps={{ blur: 1 }}
        />
        <Table.ScrollContainer minWidth={800}>
          <Table verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Project Name</Table.Th>
                <Table.Th>Description</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th style={{ textAlign: "right" }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {projectsQuery.data?.map((project) => (
                <Table.Tr key={project.id}>
                  <Table.Td>
                    <Group gap="sm">
                      <IconFolder size={24} className="text-gray-400" />
                      <Text size="sm" fw={500}>
                        {project.name}
                      </Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" lineClamp={1}>
                      {project.description || "No description"}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={project.isActive ? "green" : "red"}
                      variant="light"
                    >
                      {project.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap={0} justify="flex-end">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDeleteProject(project.id)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Box>

      <Modal
        opened={opened}
        onClose={close}
        title="Create New Project"
        centered
      >
        <ProjectForm
          onSubmit={handleCreateProject}
          isPending={createProjectMutation.isPending}
        />
      </Modal>
    </Stack>
  );
};
