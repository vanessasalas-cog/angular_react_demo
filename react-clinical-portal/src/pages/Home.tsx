import { Container, Typography, Button, Box } from '@mui/material';

export function Home() {
  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Clinical Trial Portal
        </Typography>
        <Typography variant="h5" component="h2" gutterBottom>
          React Migration - Phase 1
        </Typography>
        <Typography variant="body1" paragraph>
          This is the initial React project setup for migrating the Angular Clinical Trial Portal.
          This demonstrates:
        </Typography>
        <ul>
          <li>React Router v7 with basic routing</li>
          <li>Material-UI (MUI) component library integration</li>
          <li>TypeScript configuration</li>
          <li>Modern ESLint flat config with React plugins</li>
          <li>Vitest for testing</li>
          <li>Vite build system</li>
        </ul>
        <Box sx={{ mt: 3 }}>
          <Button variant="contained" color="primary">
            MUI Button Component
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
