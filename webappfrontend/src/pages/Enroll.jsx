import { useState } from 'react';
import { enroll } from '../api/enroll';
import { Card, CardContent, Typography, Stack, TextField, Button, Alert } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import { useNotify } from '../ui/NotifyProvider.jsx';

export default function Enroll(){
  const notify = useNotify();
  const [srn,setSrn] = useState('');
  const [code,setCode] = useState('');
  const [ok,setOk] = useState('');
  const [err,setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setOk(''); setErr(''); setSaving(true);
    try{
      const res = await enroll(srn.trim(), code.trim());
      setOk(`Enrolled! enrollment_id=${res.id}`); notify.success('Enrollment created');
      setSrn(''); setCode('');
    }catch(e){
      const msg = e?.response?.data?.message || 'Failed to enroll';
      setErr(msg); notify.error(msg);
    }finally{ setSaving(false); }
  };

  return (
    <>
      <Typography variant="h4">Enroll a Student</Typography>
      <Card sx={{ mt: 1 }}>
        <CardContent>
          <Stack component="form" onSubmit={submit} direction={{ xs:'column', sm:'row' }} spacing={2}>
            <TextField label="Student Reg No (e.g. 2023-ABC-001)" value={srn} onChange={e=>setSrn(e.target.value)} required />
            <TextField label="Course Code (e.g. CS101)" value={code} onChange={e=>setCode(e.target.value)} required />
            <Button type="submit" startIcon={<SchoolIcon />} disabled={saving}>Enroll</Button>
          </Stack>
          {ok && <Alert sx={{ mt:2 }} severity="success">{ok}</Alert>}
          {err && <Alert sx={{ mt:2 }} severity="error">{err}</Alert>}
        </CardContent>
      </Card>
    </>
  );
}
