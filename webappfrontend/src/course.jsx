import { useEffect, useState } from 'react';
import { listCourses, createCourse, updateCourse, deleteCourse } from './api/courses';
import {
  Card, CardContent, Typography, Stack, TextField, Button, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, Box, LinearProgress, Dialog,
  DialogTitle, DialogContent, DialogActions, IconButton, TablePagination
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNotify } from './ui/NotifyProvider.jsx';

export default function Course(){
  const notify = useNotify();
  const [rows,setRows] = useState([]);
  const [loading,setLoading] = useState(true);
  const [err,setErr] = useState('');
  const [code,setCode] = useState('');
  const [title,setTitle] = useState('');
  const [credits,setCredits] = useState('');
  const [saving, setSaving] = useState(false);

  // pagination
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRpp] = useState(10);
  const [total, setTotal] = useState(0);

  // edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);

  // delete confirm state
  const [delOpen, setDelOpen] = useState(false);
  const [delRow, setDelRow] = useState(null);

  async function load(p=page, per=rowsPerPage){
    try{
      setErr(''); setLoading(true);
      const data = await listCourses('', p+1, per);
      const payload = data.data ?? data;
      setRows(payload.data ?? payload);
      setTotal(payload.total ?? payload.length ?? 0);
    }catch(e){
      const msg = e?.response?.data?.message || 'Failed to load courses';
      setErr(msg); notify.error(msg);
    }finally{ setLoading(false); }
  }
  useEffect(()=>{ load(); }, []);
  useEffect(()=>{ load(page, rowsPerPage); }, [page, rowsPerPage]);

  async function onCreate(e){
    e.preventDefault(); setErr(''); setSaving(true);
    try{
      await createCourse(code.trim(), title.trim(), Number(credits || 3));
      setCode(''); setTitle(''); setCredits('');
      notify.success('Course created');
      await load(0, rowsPerPage); setPage(0);
    }catch(e){
      const msg = e?.response?.data?.message
        || Object.values(e?.response?.data?.errors || {})?.[0]?.[0]
        || 'Failed to create course';
      setErr(msg); notify.error(msg);
    }finally{ setSaving(false); }
  }

  const startEdit = (row) => { setEditRow({ ...row }); setEditOpen(true); };
  const saveEdit = async () => {
    try{
      await updateCourse(editRow.id, {
        course_code: editRow.course_code,
        title: editRow.title,
        credits: Number(editRow.credits || 3),
      });
      notify.success('Course updated');
      setEditOpen(false); setEditRow(null);
      await load(page, rowsPerPage);
    }catch(e){
      const msg = e?.response?.data?.message
        || Object.values(e?.response?.data?.errors || {})?.[0]?.[0]
        || 'Failed to update course';
      notify.error(msg);
    }
  };

  const askDelete = (row) => { setDelRow(row); setDelOpen(true); };
  const doDelete = async () => {
    try{
      await deleteCourse(delRow.id);
      notify.success('Course deleted');
      setDelOpen(false); setDelRow(null);
      await load(page, rowsPerPage);
    }catch(e){
      const msg = e?.response?.data?.message || 'Delete failed';
      notify.error(msg);
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Courses</Typography>

      <Card>
        {loading && <LinearProgress />}
        <CardContent>
          <Typography variant="h6" gutterBottom>Create Course</Typography>
          <Stack component="form" onSubmit={onCreate} direction={{ xs:'column', sm:'row' }} spacing={2}>
            <TextField label="Code (e.g. CS101)" value={code} onChange={e=>setCode(e.target.value)} required />
            <TextField label="Title" value={title} onChange={e=>setTitle(e.target.value)} required sx={{ minWidth: 240 }} />
            <TextField label="Credits" type="number" value={credits} onChange={e=>setCredits(e.target.value)} />
            <Button type="submit" startIcon={<AddIcon />} disabled={saving}>Create</Button>
            <Button variant="outlined" startIcon={<RefreshIcon />} onClick={()=>load(page, rowsPerPage)} disabled={loading}>Refresh</Button>
          </Stack>
          {err && <Alert sx={{ mt:2 }} severity="error">{err}</Alert>}
        </CardContent>
      </Card>

      <Card>
        {loading && <LinearProgress />}
        <CardContent>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Code</TableCell>
                  <TableCell>Title</TableCell>
                  <TableCell>Credits</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map(r=>(
                  <TableRow key={r.id}>
                    <TableCell>{r.course_code}</TableCell>
                    <TableCell>{r.title}</TableCell>
                    <TableCell>{r.credits}</TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={()=>startEdit(r)}><EditIcon /></IconButton>
                      <IconButton size="small" color="error" onClick={()=>askDelete(r)}><DeleteIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component="div"
            count={total}
            page={page}
            onPageChange={(_,p)=>setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={e=>{ setRpp(parseInt(e.target.value,10)); setPage(0); }}
            rowsPerPageOptions={[5,10,20]}
          />
        </CardContent>
      </Card>

      {/* Edit dialog */}
      <Dialog open={editOpen} onClose={()=>setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Course</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Code" value={editRow?.course_code || ''} onChange={e=>setEditRow(v=>({ ...v, course_code: e.target.value }))} />
            <TextField label="Title" value={editRow?.title || ''} onChange={e=>setEditRow(v=>({ ...v, title: e.target.value }))} />
            <TextField label="Credits" type="number" value={editRow?.credits || ''} onChange={e=>setEditRow(v=>({ ...v, credits: e.target.value }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={()=>setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveEdit}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={delOpen} onClose={()=>setDelOpen(false)}>
        <DialogTitle>Delete Course</DialogTitle>
        <DialogContent>Are you sure you want to delete <b>{delRow?.course_code}</b>?</DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={()=>setDelOpen(false)}>Cancel</Button>
          <Button color="error" onClick={doDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
