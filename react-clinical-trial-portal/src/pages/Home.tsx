import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Science as ScienceIcon } from '@mui/icons-material';

function Home() {
    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Welcome to Clinical Trial Portal
            </Typography>
            <Card sx={{ mt: 3 }}>
                <CardContent>
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <ScienceIcon color="primary" />
                        <Typography variant="h5">Phase 1: React Infrastructure Setup</Typography>
                    </Box>
                    <Typography variant="body1" paragraph>
                        This is the initial React implementation of the Clinical Trial Portal, migrated from Angular.
                    </Typography>
                    <Box display="flex" gap={1} mt={2}>
                        <Chip label="React 19" color="primary" />
                        <Chip label="TypeScript" color="secondary" />
                        <Chip label="MUI v5" color="success" />
                        <Chip label="React Router v7" />
                        <Chip label="Vite" />
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

export default Home;
