import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/apiClient';
import type { AppUser, UpdateRoleRequest } from '@/types/api';

export function useUsers(search?: string) {
  return useQuery<AppUser[]>({
    queryKey: ['users', search ?? ''],
    queryFn: async () => {
      const { data } = await apiClient.get<AppUser[]>('/users', {
        params: search ? { search } : undefined,
      });
      return data;
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: UpdateRoleRequest['role'] }) => {
      const { data } = await apiClient.patch<AppUser>(
        `/users/${userId}/role`,
        { role } satisfies UpdateRoleRequest,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}
