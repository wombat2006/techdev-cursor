import { EventEmitter } from 'events';
import { executeAgyPrint } from '../../src/utils/antigravity-cli';

const mockSpawn = jest.fn();

jest.mock('child_process', () => ({
  spawn: (...args: unknown[]) => mockSpawn(...args),
}));

function mockSpawnSuccess(stdout = 'ok'): void {
  mockSpawn.mockImplementation(() => {
    const child = new EventEmitter() as EventEmitter & {
      stdin: { write: jest.Mock; end: jest.Mock };
      stdout: EventEmitter;
      stderr: EventEmitter;
      kill: jest.Mock;
    };
    child.stdin = { write: jest.fn(), end: jest.fn() };
    child.stdout = new EventEmitter();
    child.stderr = new EventEmitter();
    child.kill = jest.fn();
    process.nextTick(() => {
      child.stdout.emit('data', Buffer.from(stdout));
      child.emit('close', 0);
    });
    return child;
  });
}

describe('executeAgyPrint (agy 1.5.x argv contract)', () => {
  beforeEach(() => {
    mockSpawn.mockReset();
  });

  it('attaches the prompt to --print and does not write it to stdin', async () => {
    mockSpawnSuccess('ok');
    const result = await executeAgyPrint('say ok', { model: 'gemini-4-hydrogen-medium', cwd: '/tmp' });

    expect(result.content).toBe('ok');
    const [, args] = mockSpawn.mock.calls[0];
    expect(args).toEqual(['--model', 'gemini-4-hydrogen-medium', '--print=say ok']);
    const child = mockSpawn.mock.results[0].value;
    expect(child.stdin.write).not.toHaveBeenCalled();
  });

  it('keeps a prompt that starts with dashes inside the --print value', async () => {
    mockSpawnSuccess('ok');
    await executeAgyPrint('--model looks like a flag', { model: 'm', cwd: '/tmp' });

    const [, args] = mockSpawn.mock.calls[0];
    expect(args[args.length - 1]).toBe('--print=--model looks like a flag');
  });

  it('rejects prompts over the argv size limit without spawning', async () => {
    await expect(
      executeAgyPrint('x'.repeat(121 * 1024), { model: 'm', cwd: '/tmp' })
    ).rejects.toThrow(/prompt too long/);
    expect(mockSpawn).not.toHaveBeenCalled();
  });
});
