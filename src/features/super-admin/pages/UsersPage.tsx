import { useState } from "react";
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
import {
  IconEdit,
  IconTrash,
  IconPlus,
  IconUserCircle,
} from "@tabler/icons-react";
import { useAdminUsers } from "../api/useAdminUsers";
import { UserForm } from "../components/UserForm";
import type { AdminUser } from "../super-admin.types";

export const UsersPage = () => {
  const {
    usersQuery,
    createUserMutation,
    updateUserMutation,
    deleteUserMutation,
  } = useAdminUsers();
  const [opened, { open, close }] = useDisclosure(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const handleCreateUser = (data: any) => {
    createUserMutation.mutate(data, {
      onSuccess: () => {
        close();
      },
    });
  };

  const handleEditUser = (data: any) => {
    if (!editingUser) return;
    updateUserMutation.mutate(
      { userId: editingUser.id, data },
      {
        onSuccess: () => {
          close();
          setEditingUser(null);
        },
      },
    );
  };

  const handleDeleteUser = (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      deleteUserMutation.mutate(userId);
    }
  };

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    open();
  };

  const openCreate = () => {
    setEditingUser(null);
    open();
  };

  if (usersQuery.isLoading) return <LoadingOverlay visible />;

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center">
        <Box>
          <Title order={2}>Users Management</Title>
          <Text c="dimmed" size="sm">
            Manage platform users and their administrative status.
          </Text>
        </Box>
        <Button leftSection={<IconPlus size={16} />} onClick={openCreate}>
          Create User
        </Button>
      </Group>

      <Box pos="relative">
        <LoadingOverlay
          visible={usersQuery.isRefetching}
          overlayProps={{ blur: 1 }}
        />
        <Table.ScrollContainer minWidth={800}>
          <Table verticalSpacing="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>User</Table.Th>
                <Table.Th>Email</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th style={{ textAlign: "right" }}>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {usersQuery.data?.map((user) => (
                <Table.Tr key={user.id}>
                  <Table.Td>
                    <Group gap="sm">
                      <IconUserCircle size={24} className="text-gray-400" />
                      <Text size="sm" fw={500}>
                        {user.firstName} {user.lastName}
                      </Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{user.email}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={user.isActive ? "green" : "red"}
                      variant="light"
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {user.isSuperadmin && (
                      <Badge color="blue" variant="filled">
                        Superadmin
                      </Badge>
                    )}
                  </Table.Td>
                  <Table.Td>
                    <Group gap={0} justify="flex-end">
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        onClick={() => openEdit(user)}
                      >
                        <IconEdit size={16} />
                      </ActionIcon>
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => handleDeleteUser(user.id)}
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
        onClose={() => {
          close();
          setEditingUser(null);
        }}
        title={editingUser ? "Edit User" : "Create New User"}
        centered
      >
        <UserForm
          isEdit={!!editingUser}
          initialValues={editingUser || undefined}
          onSubmit={editingUser ? handleEditUser : handleCreateUser}
          isPending={
            createUserMutation.isPending || updateUserMutation.isPending
          }
        />
      </Modal>
    </Stack>
  );
};
