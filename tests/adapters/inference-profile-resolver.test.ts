import { resolveInferenceProfile, resolveModelAlias } from '../../src/adapters/inference-profile-resolver';

describe('inference-profile-resolver', () => {
  it('resolves agy fast preset with flash model alias', () => {
    const profile = resolveInferenceProfile('agy', { preset: 'fast' });
    expect(profile.model).toBe('gemini-4-hydrogen-medium');
    expect(profile.cot).toBe('off');
  });

  it('resolves claude balanced default', () => {
    const profile = resolveInferenceProfile('claude', {});
    expect(profile.model).toBe('sonnet');
    expect(profile.effort).toBe('medium');
  });

  it('resolves codex balanced default with gpt-6.2-sol', () => {
    const profile = resolveInferenceProfile('codex', {});
    expect(profile.model).toBe('gpt-6.2-sol');
    expect(profile.effort).toBe('medium');
  });

  it('resolves codex fast preset with gpt-6.2-sol', () => {
    const profile = resolveInferenceProfile('codex', { preset: 'fast' });
    expect(profile.model).toBe('gpt-6.2-sol');
    expect(profile.cot).toBe('off');
  });

  it('maps sonnet alias for claude', () => {
    expect(resolveModelAlias('claude', 'sonnet-4.6')).toBe('sonnet');
    expect(resolveModelAlias('claude', 'claude-sonnet-4-6')).toBe('sonnet');
  });
});
