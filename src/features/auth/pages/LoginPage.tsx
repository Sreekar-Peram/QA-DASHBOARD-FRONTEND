import { Alert, Container, Paper, Title, Text } from "@mantine/core";
import { useLoginMutation } from "../api/useLogin";
import { LoginForm } from "../components/LoginForm";

export const LoginPage = () => {
  const { mutate, isPending, error } = useLoginMutation();

  return (
    <Container size="xs" className="w-full">
      <div className="sm:mx-auto sm:w-full sm:max-w-md mb-6">
        <Title order={2} className="text-center font-extrabold text-gray-900">
          Sign in to your account
        </Title>
        <Text c="dimmed" size="sm" className="text-center mt-2">
          Enter your credentials to access the dashboard
        </Text>
      </div>

      <Paper shadow="md" p={30} radius="md" withBorder>
        {error && (
          <Alert color="red" title="Error" className="mb-4">
            {error instanceof Error ? error.message : "Login failed"}
          </Alert>
        )}
        <LoginForm onSubmit={(data) => mutate(data)} isPending={isPending} />
      </Paper>
    </Container>
  );
};
