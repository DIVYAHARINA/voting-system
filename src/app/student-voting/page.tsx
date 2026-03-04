import type { Metadata } from 'next';
import StudentVotingInteractive from './components/StudentVotingInteractive';

export const metadata: Metadata = {
  title: 'SecureEVoting — Cast Your Vote',
  description: 'Student voting portal for college elections',
};

export default function StudentVotingPage() {
  return <StudentVotingInteractive />;
}