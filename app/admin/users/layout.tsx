import { ReactNode } from 'react';

export const metadata = {
  title: 'Users Management | CodeLab Admin',
  description: 'Manage system users and their permissions',
};

export default function UsersLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
