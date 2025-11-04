'use client';

import { Container, Box } from '@mui/material';
import DataTable from '@/components/DataTable';
import Header from '@/components/Header';

export default function Home() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Header />
      <Box sx={{ mt: 3 }}>
        <DataTable />
      </Box>
    </Container>
  );
}
