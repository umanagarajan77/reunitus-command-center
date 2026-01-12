import { Box, Typography } from '@mui/material';

function Settings() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Settings
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Configure your application preferences.
      </Typography>
    </Box>
  );
}

export default Settings;

