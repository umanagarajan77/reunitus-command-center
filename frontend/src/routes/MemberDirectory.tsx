import { Box, Typography } from '@mui/material';

function MemberDirectory() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Member Directory
      </Typography>
      <Typography variant="body1" color="text.secondary">
        Browse and manage your member database.
      </Typography>
    </Box>
  );
}

export default MemberDirectory;

