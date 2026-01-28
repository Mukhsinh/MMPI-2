import { useState, useEffect } from 'react';
import { UserPlus, X } from 'lucide-react';
import { UserList } from '../../components/users/UserList';
import { UserForm } from '../../components/users/UserForm';
import {
  createUser,
  updateUser,
  deleteUser,
  getUsersByRole,
  type UserWithProfile,
  type CreateUserData,
  type UpdateUserData,
} from '../../services/user.service';

export function UserManagement() {
  const [users, setUsers] = useState<UserWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getUsersByRole();
      setUsers(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data user');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (data: CreateUserData | UpdateUserData) => {
    try {
      if (editingUser) {
        await updateUser(editingUser.id, data as UpdateUserData);
        setSuccess('User berhasil diupdate');
      } else {
        await createUser(data as CreateUserData);
        setSuccess('User berhasil dibuat');
      }
      setShowModal(false);
      setEditingUser(null);
      await loadUsers();
    } catch (err) {
      throw err; // Let the form handle the error
    }
  };

  const handleEditUser = (user: UserWithProfile) => {
    setEditingUser(user);
    setShowModal(true);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      return;
    }

    try {
      await deleteUser(userId);
      setSuccess('User berhasil dihapus');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus user');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manajemen User</h1>
            <p className="text-gray-600 mt-1">
              Kelola akun pengguna dan hak akses sistem
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            <UserPlus className="h-5 w-5" />
            Tambah User
          </button>
        </div>

        {/* Success Message */}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-4 flex justify-between items-center">
            <span>{success}</span>
            <button onClick={() => setSuccess(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* User List */}
      <UserList
        users={users}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
        loading={loading}
      />

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">
                {editingUser ? 'Edit User' : 'Tambah User Baru'}
              </h2>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <UserForm
              user={editingUser || undefined}
              onSubmit={handleCreateUser}
              onCancel={handleCloseModal}
              isEdit={!!editingUser}
            />
          </div>
        </div>
      )}
    </div>
  );
}
