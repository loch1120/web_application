// src/pages/MyCourses.jsx
import { useEffect, useState } from 'react';
import {
  Stack, Typography, Card, CardContent, Table, TableHead, TableRow,
  TableCell, TableBody, Button, Alert
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import api from '../api/axios';

export default function MyCourses() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const load = async () => {
    setErr('');
    try {
      const { data } = await api.get('/my/courses');
      setData(data);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Failed to load courses');
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <Stack spacing={3}>
      <Typography variant="h4">My Courses</Typography>

      <Stack direction="row" spacing={2}>
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={load}>
          Refresh
        </Button>
        {err && <Alert severity="error">{err}</Alert>}
      </Stack>

      {data && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="subtitle1" gutterBottom>
              {data.student.name} • {data.student.student_reg_no}
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Credits</TableCell>
                  <TableCell>Marks</TableCell>
                  <TableCell>Grade</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.records.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.course.course_code}</TableCell>
                    <TableCell>{r.course.title}</TableCell>
                    <TableCell>{r.course.credits}</TableCell>
                    <TableCell>{r.result?.marks ?? '-'}</TableCell>
                    <TableCell>{r.result?.grade ?? '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
