import {
  Table,
  Button,
  Group,
  Title,
  Text,
  Badge,
  Modal,
  Stack,
  LoadingOverlay,
  Box,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconUser, IconFolder } from "@tabler/icons-react";
import { useAdminPermissions } from "../api/useAdminPermissions";
import { PermissionForm } from "../components/PermissionForm";
import { useAdminUsers } from "../api/useAdminUsers";
import { useAdminProjects } from "../api/useAdminProjects";

export const RolesPage = () => {
  const { permissionsQuery, upsertPermissionMutation } = useAdminPermissions();
  const { usersQuery } = useAdminUsers();
  const { projectsQuery } = useAdminProjects();
  const [opened, { open, close }] = useDisclosure(false);

  const handleUpsertPermission = (data: any) => {
    upsertPermissionMutation.mutate(data, {
      onSuccess: () => {
        close();
      },
    });
  };

  const getEmailById = (id: string) =>
    usersQuery.data?.find((u) => u.id === id)?.email || id;
  const getProjectNameById = (id: string) =>
    projectsQuery.data?.find((p) => p.id === id)?.name || id;

  if (permissionsQuery.isLoading) return <LoadingOverlay visible />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <Box>
          <Title order={2}>Permissions & Role Mappings</Title>
          <Text c="dimmed" size="sm">
            Configure user access to specific projects and their permission
            levels.
          </Text>
        </Box>
        <Button leftSection={<IconPlus size={16} />} onClick={open}>
          Grant New Permission
        </Button>
      </Group>

      <Box pos="relative">
        <LoadingOverlay
          visible={permissionsQuery.isRefetching}
          overlayProps={{ blur: 1 }}
        />
        <Table.ScrollContainer minWidth={1000}>
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>User</Table.Th>
                <Table.Th>Project</Table.Th>
                <Table.Th>Admin</Table.Th>
                <Table.Th>Read</Table.Th>
                <Table.Th>Create</Table.Th>
                <Table.Th>Update</Table.Th>
                <Table.Th>Delete</Table.Th>
                <Table.Th>Manage</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {permissionsQuery.data?.length === 0 ? (
                <Table.Tr>
                  <Table.Td
                    colSpan={8}
                    style={{ textAlign: "center", padding: "40px" }}
                  >
                    <Text c="dimmed">
                      No permission mappings found. Click "Grant New Permission"
                      to start.
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ) : (
                permissionsQuery.data?.map((permission) => (
                  <Table.Tr key={permission.id}>
                    <Table.Td>
                      <Group gap="xs">
                        <IconUser size={16} className="text-gray-400" />
                        <Text size="sm">
                          {permission.userEmail ||
                            getEmailById(permission.userId)}
                        </Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Group gap="xs">
                        <IconFolder size={16} className="text-gray-400" />
                        <Text size="sm">
                          {permission.projectName ||
                            getProjectNameById(permission.projectId)}
                        </Text>
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.isAdmin ? "blue" : "gray"}
                        variant={permission.isAdmin ? "filled" : "outline"}
                      >
                        {permission.isAdmin ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.isRead ? "green" : "gray"}
                        variant={permission.isRead ? "filled" : "outline"}
                      >
                        {permission.isRead ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.isCreate ? "green" : "gray"}
                        variant={permission.isCreate ? "filled" : "outline"}
                      >
                        {permission.isCreate ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.isUpdate ? "green" : "gray"}
                        variant={permission.isUpdate ? "filled" : "outline"}
                      >
                        {permission.isUpdate ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.isDelete ? "green" : "gray"}
                        variant={permission.isDelete ? "filled" : "outline"}
                      >
                        {permission.isDelete ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={permission.canManage ? "blue" : "gray"}
                        variant={permission.canManage ? "filled" : "outline"}
                      >
                        {permission.canManage ? "Yes" : "No"}
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))
              )}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </Box>

      <Modal
        opened={opened}
        onClose={close}
        title="Grant User Access to Project"
        centered
        size="lg"
      >
        <PermissionForm
          onSubmit={handleUpsertPermission}
          isPending={upsertPermissionMutation.isPending}
        />
      </Modal>
    </Stack>
  );
};
