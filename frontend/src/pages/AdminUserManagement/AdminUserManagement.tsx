import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import './AdminUserManagement.css';

interface User {
  id: number;
  username: string;
  fullName: string;
  email: string;
  role: 'MEMBER' | 'TRAINER' | 'ADMIN';
  active: boolean;
  photoUrl?: string; // 🆕 photo URL from backend
}

const roles = ['ALL', 'MEMBER', 'TRAINER', 'ADMIN'] as const;

const AdminUserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<typeof roles[number]>('ALL');

  // Create form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const initialNewUser = {
    username: '',
    fullName: '',
    email: '',
    role: '' as User['role'] | '',
    password: '',
  };
  const [newUser, setNewUser] = useState(initialNewUser);

  // Edit form state
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUserForm, setEditUserForm] = useState({
    username: '',
    fullName: '',
    email: '',
    role: '' as User['role'] | '',
    password: '',
  });

  // Delete confirmation
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  // Fetch users
  const fetchUsers = async (roleFilter: typeof roles[number] = filterRole) => {
    setLoading(true);
    setError(null);
    try {
      let url = '/api/admin/users';
      if (roleFilter !== 'ALL') {
        url += `?role=${roleFilter}`;
      }
      const response = await api.get<User[]>(url);
      setUsers(response.data);
    } catch {
      setError('Failed to load users.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, [filterRole, success]);

  // Toggle active/suspend
  const handleToggleActive = async (user: User) => {
    setError(null);
    setSuccess(null);
    try {
      await api.patch(`/api/admin/users/${user.id}/active?active=${!user.active}`);
      setSuccess(`User "${user.username}" is now ${!user.active ? 'active' : 'suspended'}.`);
      fetchUsers();
    } catch {
      setError('Failed to update user status.');
    }
  };

  // Create user
  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newUser.role) {
      setError('Role is required');
      return;
    }
    if (!newUser.password) {
      setError('Password is required');
      return;
    }

    try {
      await api.post('/api/admin/users', newUser);
      setSuccess('User created!');
      setShowCreateForm(false);
      setNewUser(initialNewUser);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create user.');
    }
  };

  // Edit user modal
  const openEditModal = (user: User) => {
    setEditingUser(user);
    setEditUserForm({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      password: '',
    });
    setError(null);
    setSuccess(null);
  };

  const handleEditUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingUser) return;

    setError(null);
    setSuccess(null);

    const roleToSend = editUserForm.role !== '' ? editUserForm.role : undefined;

    const updatePayload: Partial<User & { password?: string }> = {
      username: editUserForm.username,
      fullName: editUserForm.fullName,
      email: editUserForm.email,
      role: roleToSend,
    };
    if (editUserForm.password.trim() !== '') {
      updatePayload.password = editUserForm.password;
    }

    try {
      await api.put(`/api/admin/users/${editingUser.id}`, updatePayload);
      setSuccess(`User "${updatePayload.username}" updated successfully.`);
      setEditingUser(null);
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update user.');
    }
  };

  // Delete user
  const confirmDeleteUser = (user: User) => {
    setDeletingUser(user);
  };

  const handleDeleteUser = async () => {
    if (!deletingUser) return;
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/api/admin/users/${deletingUser.id}`);
      setSuccess(`User "${deletingUser.username}" has been deleted.`);
      setDeletingUser(null);
      fetchUsers();
    } catch {
      setError('Failed to delete user.');
    }
  };

  // 🆕 Upload photo
  const handlePhotoUpload = async (userId: number, file: File | null) => {
    if (!file) return;
    setError(null);
    setSuccess(null);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      await api.post(`/api/admin/users/${userId}/photo`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess('Photo uploaded successfully.');
      fetchUsers();
    } catch {
      setError('Failed to upload photo.');
    }
  };

  return (
    <div className="admin-user-management-container">
      <h1>Admin Dashboard – User Management</h1>

      {success && <div className="success-msg">{success}</div>}
      {error && <div className="error-msg">{error}</div>}

      {/* Filter */}
      <div className="filter-container">
        <label htmlFor="roleFilter">Filter by Role: </label>
        <select
          id="roleFilter"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value as typeof roles[number])}
        >
          {roles.map((roleOption) => (
            <option key={roleOption} value={roleOption}>
              {roleOption}
            </option>
          ))}
        </select>
      </div>

      {/* Create User */}
      <button onClick={() => setShowCreateForm(true)} className="create-btn">
        + Create User
      </button>
      {showCreateForm && (
        <form onSubmit={handleCreateUser} className="user-form">
          <h2>Create New User</h2>
          <label>
            Username:
            <input
              required
              value={newUser.username}
              onChange={(e) => setNewUser((u) => ({ ...u, username: e.target.value }))}
            />
          </label>
          <label>
            Full Name:
            <input
              required
              value={newUser.fullName}
              onChange={(e) => setNewUser((u) => ({ ...u, fullName: e.target.value }))}
            />
          </label>
          <label>
            Email:
            <input
              required
              type="email"
              value={newUser.email}
              onChange={(e) => setNewUser((u) => ({ ...u, email: e.target.value }))}
            />
          </label>
          <label>
            Role:
            <select
              required
              value={newUser.role}
              onChange={(e) =>
                setNewUser((u) => ({
                  ...u,
                  role: e.target.value as User['role'],
                }))
              }
            >
              <option value="">Select</option>
              <option value="MEMBER">MEMBER</option>
              <option value="TRAINER">TRAINER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
          <label>
            Password:
            <input
              required
              type="password"
              value={newUser.password}
              onChange={(e) => setNewUser((u) => ({ ...u, password: e.target.value }))}
            />
          </label>
          <div className="form-actions">
            <button type="submit">Create</button>
            <button
              type="button"
              onClick={() => {
                setShowCreateForm(false);
                setNewUser(initialNewUser);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      {loading ? (
        <p>Loading Users...</p>
      ) : (
        <table className="user-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Username</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
              <th>Upload Photo</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={8}>No users found.</td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <img
                      src={
                        user.photoUrl
                          ? `http://localhost:8080${user.photoUrl}`
                          : '/images/placeholder-user.png'
                      }
                      alt={user.fullName}
                      className="trainer-photo"
                    />
                  </td>
                  <td>{user.username}</td>
                  <td>{user.fullName}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td className={user.active ? 'status-active' : 'status-suspended'}>
                    {user.active ? 'Active' : 'Suspended'}
                  </td>
                  <td>
                    <button onClick={() => openEditModal(user)}>Edit</button>
                    <button onClick={() => handleToggleActive(user)}>
                      {user.active ? 'Suspend' : 'Reactivate'}
                    </button>
                    <button onClick={() => confirmDeleteUser(user)}>Delete</button>
                  </td>
                  <td>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        handlePhotoUpload(user.id, e.target.files ? e.target.files[0] : null)
                      }
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminUserManagement;
