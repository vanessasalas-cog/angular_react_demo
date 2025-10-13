import { Typography, Paper, Box } from '@mui/material';

function About() {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                About This Project
            </Typography>
            <Paper sx={{ p: 3, mt: 3 }}>
                <Typography variant="h6" gutterBottom>
                    JIRA Ticket: VJ-3
                </Typography>
                <Typography variant="body1" paragraph>
                    Phase 1 of the Angular to React migration project. This implementation establishes the React project
                    infrastructure with modern tooling.
                </Typography>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Key Technologies:
                </Typography>
                <Typography component="ul">
                    <li>Vite - Fast build tool and dev server</li>
                    <li>React Router v7 - Client-side routing</li>
                    <li>Material-UI (MUI) v5 - Component library</li>
                    <li>TypeScript - Type safety</li>
                    <li>Vitest - Unit testing framework</li>
                    <li>ESLint - Code quality</li>
                    <li>Prettier - Code formatting</li>
                </Typography>
            </Paper>
        </Box>
    );
}

export default About;
