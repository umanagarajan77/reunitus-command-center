import { Box, Typography, Grid, Card, CardContent, Alert, CircularProgress } from '@mui/material';
import {
  Event as EventIcon,
  People as PeopleIcon,
  Contacts as ContactsIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useHealthCheck } from '@/services/health';

const dashboardMetrics = [
  { title: 'Upcoming Events', value: '3', icon: <EventIcon />, color: '#1976d2' },
  { title: 'Active Volunteers', value: '42', icon: <PeopleIcon />, color: '#2e7d32' },
  { title: 'Total Members', value: '1,247', icon: <ContactsIcon />, color: '#ed6c02' },
  { title: 'Engagement Rate', value: '68%', icon: <TrendingUpIcon />, color: '#9c27b0' },
];

function Dashboard() {
  const { data: health, isLoading, error } = useHealthCheck();

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Welcome to the Reunitus Command Center. Here's an overview of your organization.
      </Typography>

      {/* Backend Health Status */}
      <Box sx={{ mb: 3 }}>
        {isLoading ? (
          <Alert severity="info" icon={<CircularProgress size={20} />}>
            Checking backend connection...
          </Alert>
        ) : error ? (
          <Alert severity="error" icon={<ErrorIcon />}>
            Backend is not connected. Please check your API configuration.
          </Alert>
        ) : health?.status === 'ok' ? (
          <Alert severity="success" icon={<CheckCircleIcon />}>
            Backend connected ({health.service} v{health.version})
          </Alert>
        ) : null}
      </Box>

      <Grid container spacing={3}>
        {dashboardMetrics.map((metric) => (
          <Grid item xs={12} sm={6} md={3} key={metric.title}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 48,
                      height: 48,
                      borderRadius: 2,
                      backgroundColor: `${metric.color}20`,
                      color: metric.color,
                      mr: 2,
                    }}
                  >
                    {metric.icon}
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {metric.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {metric.value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Dashboard;

