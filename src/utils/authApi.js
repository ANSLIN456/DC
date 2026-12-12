
import { authenticatedRequest } from './api';

export async function getMyProfile() {
  return authenticatedRequest('/api/auth/me');
}
