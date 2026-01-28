import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import type { UserRole } from '../../types/auth.types';

/**
 * Property-Based Tests untuk User Management
 * Feature: mmpi-2-system
 * 
 * **Validates: Requirements 1.6, 15.1**
 */

describe('User Management Properties', () => {
  // Mock user service untuk testing
  const mockUserService = {
    users: new Map<string, {
      id: string;
      email: string;
      full_name: string;
      role: UserRole;
      phone?: string;
      created_at: string;
    }>(),
    
    createUser(data: {
      email: string;
      password: string;
      full_name: string;
      role: UserRole;
      phone?: string;
    }): { id: string; email: string; full_name: string; role: UserRole; phone?: string; created_at: string } {
      // Validate input
      if (!data.email || !data.email.includes('@')) {
        throw new Error('Email tidak valid');
      }
      
      if (!data.password || data.password.length < 6) {
        throw new Error('Password minimal 6 karakter');
      }
      
      if (!data.full_name || data.full_name.trim().length === 0) {
        throw new Error('Nama lengkap wajib diisi');
      }
      
      if (!['admin', 'psikiater', 'operator', 'peserta'].includes(data.role)) {
        throw new Error('Role tidak valid');
      }
      
      // Check if email already exists
      for (const user of this.users.values()) {
        if (user.email === data.email) {
          throw new Error('Email sudah terdaftar');
        }
      }
      
      // Create user
      const userId = `user_${Math.random().toString(36).substring(7)}`;
      const user = {
        id: userId,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        phone: data.phone,
        created_at: new Date().toISOString(),
      };
      
      this.users.set(userId, user);
      return user;
    },
    
    getUserById(userId: string) {
      return this.users.get(userId);
    },
    
    getUsersByRole(role?: UserRole) {
      const allUsers = Array.from(this.users.values());
      if (!role) return allUsers;
      return allUsers.filter(u => u.role === role);
    },
    
    updateUser(userId: string, data: {
      full_name?: string;
      role?: UserRole;
      phone?: string;
    }) {
      const user = this.users.get(userId);
      if (!user) {
        throw new Error('User tidak ditemukan');
      }
      
      const updated = {
        ...user,
        full_name: data.full_name ?? user.full_name,
        role: data.role ?? user.role,
        phone: data.phone ?? user.phone,
      };
      
      this.users.set(userId, updated);
      return updated;
    },
    
    deleteUser(userId: string) {
      return this.users.delete(userId);
    },
    
    clearUsers() {
      this.users.clear();
    }
  };

  beforeEach(() => {
    mockUserService.clearUsers();
  });

  // Custom arbitraries
  const roleArbitrary = fc.constantFrom<UserRole>('admin', 'psikiater', 'operator', 'peserta');
  
  const validUserDataArbitrary = fc.record({
    email: fc.emailAddress(),
    password: fc.string({ minLength: 6, maxLength: 20 }),
    full_name: fc.string({ minLength: 3, maxLength: 50 }).filter(s => s.trim().length > 0),
    role: roleArbitrary,
    phone: fc.option(fc.string({ minLength: 10, maxLength: 15 }), { nil: undefined }),
  });

  /**
   * Feature: mmpi-2-system, Property 5: User creation assigns roles correctly
   * **Validates: Requirements 1.6, 15.1**
   */
  it('should assign roles correctly when creating users', () => {
    fc.assert(
      fc.property(
        validUserDataArbitrary,
        (userData) => {
          const createdUser = mockUserService.createUser(userData);
          expect(createdUser.role).toBe(userData.role);
          
          const retrievedUser = mockUserService.getUserById(createdUser.id);
          expect(retrievedUser).toBeDefined();
          expect(retrievedUser!.role).toBe(userData.role);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should create users with all specified data', () => {
    fc.assert(
      fc.property(
        validUserDataArbitrary,
        (userData) => {
          const createdUser = mockUserService.createUser(userData);
          
          expect(createdUser.email).toBe(userData.email);
          expect(createdUser.full_name).toBe(userData.full_name);
          expect(createdUser.role).toBe(userData.role);
          expect(createdUser.phone).toBe(userData.phone);
          expect(createdUser.id).toBeDefined();
          expect(createdUser.created_at).toBeDefined();
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should retrieve users by role correctly', () => {
    fc.assert(
      fc.property(
        fc.array(validUserDataArbitrary, { minLength: 5, maxLength: 15 }),
        roleArbitrary,
        (usersData, filterRole) => {
          const createdUsers = usersData.map(data => {
            try {
              return mockUserService.createUser(data);
            } catch (e) {
              return null;
            }
          }).filter(u => u !== null);
          
          const filteredUsers = mockUserService.getUsersByRole(filterRole);
          
          filteredUsers.forEach(user => {
            expect(user.role).toBe(filterRole);
          });
          
          const expectedCount = createdUsers.filter(u => u!.role === filterRole).length;
          expect(filteredUsers.length).toBe(expectedCount);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should maintain role integrity after updates', () => {
    fc.assert(
      fc.property(
        validUserDataArbitrary,
        roleArbitrary,
        (userData, newRole) => {
          const createdUser = mockUserService.createUser(userData);
          const updatedUser = mockUserService.updateUser(createdUser.id, { role: newRole });
          
          expect(updatedUser.role).toBe(newRole);
          
          const retrievedUser = mockUserService.getUserById(createdUser.id);
          expect(retrievedUser!.role).toBe(newRole);
          expect(retrievedUser!.email).toBe(createdUser.email);
          expect(retrievedUser!.full_name).toBe(createdUser.full_name);
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should enforce unique emails', () => {
    fc.assert(
      fc.property(
        validUserDataArbitrary,
        fc.string({ minLength: 6, maxLength: 20 }),
        fc.string({ minLength: 3, maxLength: 50 }),
        roleArbitrary,
        (firstUser, password2, name2, role2) => {
          mockUserService.createUser(firstUser);
          
          expect(() => {
            mockUserService.createUser({
              email: firstUser.email,
              password: password2,
              full_name: name2,
              role: role2,
            });
          }).toThrow('Email sudah terdaftar');
          
          const allUsers = mockUserService.getUsersByRole();
          const usersWithEmail = allUsers.filter(u => u.email === firstUser.email);
          expect(usersWithEmail.length).toBe(1);
        }
      ),
      { numRuns: 30 }
    );
  });

  it('should support all four role types', () => {
    const roles: UserRole[] = ['admin', 'psikiater', 'operator', 'peserta'];
    
    fc.assert(
      fc.property(
        fc.emailAddress(),
        fc.string({ minLength: 6, maxLength: 20 }),
        fc.string({ minLength: 3, maxLength: 50 }),
        (emailBase, password, full_name) => {
          const createdUsers = roles.map((role, index) => {
            return mockUserService.createUser({
              email: `${index}_${emailBase}`,
              password,
              full_name: `${full_name} ${role}`,
              role,
            });
          });
          
          expect(createdUsers.length).toBe(4);
          createdUsers.forEach((user, index) => {
            expect(user.role).toBe(roles[index]);
          });
          
          roles.forEach(role => {
            const usersWithRole = mockUserService.getUsersByRole(role);
            expect(usersWithRole.length).toBeGreaterThanOrEqual(1);
            expect(usersWithRole.every(u => u.role === role)).toBe(true);
          });
        }
      ),
      { numRuns: 20 }
    );
  });
});
