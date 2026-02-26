import { Outlet } from "react-router-dom";
import { Box, Container, Paper } from "@mantine/core";

export const SuperAdminLayout = () => {
  return (
    <Container size="xl" py="md">
      <Box mb="xl">
        <header>
          <h1 className="text-3xl font-extrabold text-gray-900">
            Platform Administration
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            System-wide management for users, project assignments, and role
            permissions.
          </p>
        </header>
      </Box>

      <Paper
        shadow="sm"
        radius="md"
        p="xl"
        withBorder
        className="bg-white min-h-[600px]"
      >
        <Outlet />
      </Paper>
    </Container>
  );
};
