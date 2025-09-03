import { useEffect, useState } from 'react';
import {
  Card, CardContent, Typography, Stack, TextField, Button, Alert,
  Table, TableHead, TableRow, TableCell, TableBody, Box, LinearProgress,
  TablePagination, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/PersonAddAlt1';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

import {
  listStudents,
  createStudent,
  updateStudent,
  deleteStudent
} from '../api/students';

import { useNotify } from '../ui/NotifyProvider.jsx';

export default function Students(){
  const notify = useNotify();

  // table data
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  // search (debounced)
  const [qInternal, setQInternal] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQ(qInternal), 300);
    return () => clearTimeout(t);
  }, [qInternal]);

  // pagination
  const [page, setPage] = useState(0);        
  const [rowsPerPage, setRpp] = useState(10);
  const [total, setTotal] = useState(0);

  // create form
  const [reg, setReg] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [creating, setCreating] = useState(false);

  // edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // delete confirm
  const [delOpen, setDelOpen] = useState(false);
  const [delRow, setDelRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function load(p = page, per = rowsPerPage, query = q) {
    try {
      setErr('');
      setLoading(true);
      const data = await listStudents(query, p + 1, per);
      const payload = data.data ?? data;         // supports paginator or plain array
      const list = payload.data ?? payload;
      setRows(list);
      setTotal(payload.total ?? list.length ?? 0);
    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to load students';
      setErr(msg);
      notify?.error?.(msg);
    } finally {
      setLoading(false);
    }
  }

  // initial + reactive loads
  useEffect(() => { load(); }, []);
  useEffect(() => { load(0, rowsPerPage, q); setPage(0); }, [q]);
  useEffect(() => { load(page, rowsPerPage, q); }, [page, rowsPerPage]);

  // CREATE
  const onCreate = async (e) => {
    e.preventDefault();
    setErr('');
    setCreating(true);
    try {
      await createStudent(reg.trim(), name.trim(), email.trim());
      setReg(''); setName(''); setEmail('');
      notify?.success?.('Student created');
      await load(0, rowsPerPage, q);
      setPage(0);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        Object.values(e?.response?.data?.errors || {})?.[0]?.[0] ||
        'Failed to create student';
      setErr(msg);
      notify?.error?.(msg);
    } finally {
      setCreating(false);
    }
  };

  // EDIT
  const startEdit = (row) => { setEditRow({ ...row }); setEditOpen(true); };
  const saveEdit = async () => {
    setSavingEdit(true);
    try {
      await updateStudent(editRow.id, {
        student_reg_no: editRow.student_reg_no,
        name: editRow.name,
        email: editRow.email,
      });
      notify?.success?.('Student updated');
      setEditOpen(false);
      setEditRow(null);
      await load(page, rowsPerPage, q);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        Object.values(e?.response?.data?.errors || {})?.[0]?.[0] ||
        'Failed to update student';
      notify?.error?.(msg);
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE
  const askDelete = (row) => { setDelRow(row); setDelOpen(true); };
  const doDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(delRow.id);
      notify?.success?.('Student deleted');
      setDelOpen(false);
      setDelRow(null);
      await load(page, rowsPerPage, q);
    } catch (e) {
      const msg = e?.response?.data?.message || 'Delete failed';
      notify?.error?.(msg);
    } finally {
      setDeleting(false);
    }
  };

  const empty = !loading && rows.length === 0;

  return (
    <Stack spacing={2}>
      <Typography variant="h4">Students</Typography>

      {/* Search */}
      <Card>
        {loading && <LinearProgress />}
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              label="Search name / reg / email"
              value={qInternal}
              onChange={(e) => setQInternal(e.target.value)}
              fullWidth
            />
            <Button variant="outlined" startIcon={<SearchIcon />} onClick={() => load(0, rowsPerPage, qInternal)}>
              Search
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Create */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Create Student</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} component="form" onSubmit={onCreate}>
            <TextField label="Reg No (e.g. 2023-ABC-004)" value={reg} onChange={(e) => setReg(e.target.value)} required />
            <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <Button type="submit" startIcon={<AddIcon />} disabled={creating}>Create</Button>
          </Stack>
          {err && <Alert sx={{ mt: 2 }} severity="error">{err}</Alert>}
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        {loading && <LinearProgress />}
        <CardContent>
          {empty ? (
            <Typography color="text.secondary">No students found.</Typography>
          ) : (
            <>
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>Reg No</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell>{s.id}</TableCell>
                        <TableCell>{s.student_reg_no}</TableCell>
                        <TableCell>{s.name}</TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => startEdit(s)}>
                            <EditIcon />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => askDelete(s)}>
                            <DeleteIcon />
                          </IconButton>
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
                onPageChange={(_, p) => setPage(p)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRpp(parseInt(e.target.value, 10)); setPage(0); }}
                rowsPerPageOptions={[5, 10, 20]}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Edit dialog */}
      <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Student</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Reg No"
              value={editRow?.student_reg_no || ''}
              onChange={(e) => setEditRow((v) => ({ ...v, student_reg_no: e.target.value }))}
            />
            <TextField
              label="Name"
              value={editRow?.name || ''}
              onChange={(e) => setEditRow((v) => ({ ...v, name: e.target.value }))}
            />
            <TextField
              label="Email"
              value={editRow?.email || ''}
              onChange={(e) => setEditRow((v) => ({ ...v, email: e.target.value }))}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={saveEdit} disabled={savingEdit}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={delOpen} onClose={() => setDelOpen(false)}>
        <DialogTitle>Delete Student</DialogTitle>
        <DialogContent>
          Are you sure you want to delete <b>{delRow?.name}</b> ({delRow?.student_reg_no})?
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setDelOpen(false)}>Cancel</Button>
          <Button color="error" onClick={doDelete} disabled={deleting}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
