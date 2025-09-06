import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Stack, Typography, Card, CardContent, TextField, Button, Table,
  TableHead, TableRow, TableCell, TableBody, Alert
} from '@mui/material';
import api from '../api/axios';

function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}
const useQuery = () => new URLSearchParams(useLocation().search);

export default function Transcript() {
  const user = getUser();
  const isAdmin = user?.role === 'admin';
  const q = useQuery();
  const meParam = q.get('me');
  const isSelf = !isAdmin || meParam === '1';

  const [studentId, setStudentId] = useState('');
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');

  const title = useMemo(
    () => (isSelf ? 'My Transcript' : 'Student Transcript'),
    [isSelf]
  );

  const load = async () => {
    setErr('');
    try {
      const url = isSelf ? '/my/transcript' : `/reports/student/${studentId}`;
      const { data } = await api.get(url);
      setData(data);
    } catch (e) {
      setErr(e?.response?.data?.message || 'Failed to load transcript');
    }
  };

  useEffect(() => { if (isSelf) load(); }, []); // self loads on mount

  return (
    <Stack spacing={3}>
      <Typography variant="h4">{title}</Typography>

      {!isSelf && (
        <Card variant="outlined">
          <CardContent>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                label="Student ID (numeric)"
                value={studentId}
                onChange={e=>setStudentId(e.target.value)}
                sx={{ width: 260 }}
              />
              <Button variant="contained" onClick={load}>Load</Button>
            </Stack>
          </CardContent>
        </Card>
      )}

      {err && <Alert severity="error">{err}</Alert>}

      {data && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" gutterBottom>
              {data.student.name} &nbsp;•&nbsp; {data.student.student_reg_no} &nbsp;•&nbsp; {data.student.email}
            </Typography>

            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Course</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Credits</TableCell>
                  <TableCell>Marks</TableCell>
                  <TableCell>Grade</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.records.map(r => (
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
