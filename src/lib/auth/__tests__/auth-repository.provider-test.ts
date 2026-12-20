import { authRepository, getAuthRepository } from '../auth-repository.provider';
import { mockAuthRepository } from '../mock/auth-repository.mock';

describe('getAuthRepository', () => {
  it('defaults to the mock repository', () => {
    expect(getAuthRepository('mock')).toBe(mockAuthRepository);
    expect(getAuthRepository('anything-else')).toBe(mockAuthRepository);
    expect(getAuthRepository('')).toBe(mockAuthRepository);
  });

  it('throws for live mode until a live repository exists', () => {
    expect(() => getAuthRepository('live')).toThrow(
      'Live auth repository is not implemented yet.'
    );
  });

  it('exports the default repository instance', () => {
    expect(authRepository).toBe(mockAuthRepository);
  });
});
