import type { Metadata } from 'next';
import LoginInteractive from './components/LoginInteractive';

export const metadata: Metadata = {
  title: 'SecureEVoting — Login',
  description: 'Secure Multi-Position College E-Voting System',
};

export default function LoginPage() {
  return <LoginInteractive />;
}