import { useState } from 'react';
import { studentTranscript } from '../api/reports';
import { saveResult } from '../api/results';
import {
  Card, CardContent, Typography, Stack, TextField, Button, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, Box, LinearProgress
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import SearchIcon from '@mui/icons-material/Search';
import { useNotify } from '../ui/NotifyProvider.jsx';

export default function Transcript(){
  const notify = useNotify();
  const [studentId,setStudentId] = useState('');
  const [data,setData] = useState(null);
  const [err,setErr] = useState('');
  const [loading,setLoading] = useState(false);

  const [eid,setEid] = useState('');
  const [marks,setMarks] = useState('');
  const [grade,setGrade] = useState('');
  const [saving,setSaving] = useState(false);

  const load = async () => {
    setErr(''); setData(null); setLoading(true);
    try{ setData(await studentTranscript(studentId)); }
    catch(e){ const msg = e?.response?.data?.message || 'Failed to load transcript'; setErr(msg); notify.error(msg); }
    finally{ setLoading(false); }
  };

  const update = async () => {
    setErr(''); setSaving(true);
    try{
      await saveResult(Number(eid), Number(marks), grade);
      notify.success('Result saved');
      await load(); setEid(''); setMarks(''); setGrade('');
    }catch(e){
      const msg = e?.response?.data?.message || 'Failed to save result';
      setErr(msg); notify.error(msg);
    }finally{ setSaving(false); }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Student Transcript</Typography>

      <Card>
        {loading && <LinearProgress />}
        <CardContent>
          <Stack direction={{ xs:'column', sm:'row' }} spacing={2} component="form" onSubmit={(e)=>{ e.preventDefault(); load(); }}>
            <TextField label="Student ID (numeric)" value={studentId} onChange={e=>setStudentId(e.target.value)} required />
            <Button type="submit" startIcon={<SearchIcon />}>Load</Button>
          </Stack>
          {err && <Alert sx={{ mt:2 }} severity="error">{err}</Alert>}
        </CardContent>
      </Card>

      {data && (
        <Card>
          <CardContent>
            <Typography variant="subtitle1" gutterBottom>
              <b>{data.student.name}</b> — {data.student.student_reg_no}
            </Typography>

            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Enrollment ID</TableCell>
                    <TableCell>Course</TableCell>
                    <TableCell>Marks</TableCell>
                    <TableCell>Grade</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.records.map(r=>(
                    <TableRow key={r.id}>
                      <TableCell>{r.id}</TableCell>
                      <TableCell>{r.course?.course_code} — {r.course?.title}</TableCell>
                      <TableCell>{r.result?.marks ?? '-'}</TableCell>
                      <TableCell>{r.result?.grade ?? '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>

            <Typography variant="h6" sx={{ mt: 2 }}>Update/Add Result</Typography>
            <Stack direction={{ xs:'column', sm:'row' }} spacing={2}>
              <TextField label="Enrollment ID" value={eid} onChange={e=>setEid(e.target.value)} />
              <TextField label="Marks (0-100)" type="number" inputProps={{ min:0, max:100 }}
                value={marks} onChange={e=>setMarks(e.target.value)} />
              <TextField label="Grade (A/B/C…)" value={grade} onChange={e=>setGrade(e.target.value)} />
              <Button startIcon={<SaveIcon />} onClick={update} disabled={!eid || saving}>Save</Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
