
export interface TestResult {
  id: string;
  name: string;
  group: string;
  status: 'passed' | 'failed' | 'running' | 'idle';
  message?: string;
  duration?: number;
}

export type TestFn = () => Promise<void> | void;

export class TestingService {
  private tests: { id: string; name: string; group: string; fn: TestFn }[] = [];

  addTest(group: string, name: string, fn: TestFn) {
    this.tests.push({ id: Math.random().toString(36).substr(2, 9), name, group, fn });
  }

  async runAll(onUpdate: (results: TestResult[]) => void) {
    const results: TestResult[] = this.tests.map(t => ({ 
      id: t.id, 
      name: t.name, 
      group: t.group, 
      status: 'idle' 
    }));
    
    onUpdate([...results]);

    for (let i = 0; i < this.tests.length; i++) {
      const test = this.tests[i];
      results[i].status = 'running';
      onUpdate([...results]);

      const start = performance.now();
      try {
        await test.fn();
        results[i].status = 'passed';
      } catch (err: any) {
        results[i].status = 'failed';
        results[i].message = err.message || 'Test failed';
      } finally {
        results[i].duration = performance.now() - start;
        onUpdate([...results]);
      }
    }
  }

  // Assertion helpers
  static assert(condition: boolean, message: string) {
    if (!condition) throw new Error(message);
  }

  static assertEquals(actual: any, expected: any, message: string) {
    if (JSON.stringify(actual) !== JSON.stringify(expected)) {
      throw new Error(`${message}: Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  }
}
