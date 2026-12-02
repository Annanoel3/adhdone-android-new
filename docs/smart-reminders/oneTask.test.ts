// Free check of the net under ONE TASK PER REMINDER (no model call, no
// network). Run: NO_COLOR=1 deno run docs/smart-reminders/oneTask.test.ts
// or: node --experimental-strip-types docs/smart-reminders/oneTask.test.ts
import { oneTaskOnly, ONE_TASK_NEXT_MS } from '../../base44/shared/oneTask.ts';

let fails = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) fails++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`}`);
};
const tasks = [{ id: 'a', title: 'Water the plants' }, { id: 'b', title: 'Take out the trash' }, { id: 'c', title: 'Call the dentist' }];
const pair = (r: { task: any; rest: string[] } | null) => (r ? [r.task.id, r.rest] : null);

eq('one task named: goes out as written', oneTaskOnly('a', ['a'], tasks), null);
eq('no task named: goes out as written', oneTaskOnly(null, [], tasks), null);
eq('the same task listed twice is one task', oneTaskOnly('a', ['a', 'a'], tasks), null);
eq('two named, no pick: the first listed is kept', pair(oneTaskOnly(null, ['b', 'a'], tasks)), ['b', ['a']]);
eq('two named, with a pick: the pick is kept', pair(oneTaskOnly('a', ['b', 'a'], tasks)), ['a', ['b']]);
eq('three named: one kept, two left over, in the order listed', pair(oneTaskOnly('c', ['a', 'b', 'c'], tasks)), ['c', ['a', 'b']]);
eq('a pick outside the list: the pick is kept, everything listed is left over', pair(oneTaskOnly('c', ['a', 'b'], tasks)), ['c', ['a', 'b']]);
eq('a pick that is not a task: the first listed is kept', pair(oneTaskOnly('z', ['a', 'b'], tasks)), ['a', ['b']]);
eq('a listed id that is not a task is never kept', pair(oneTaskOnly(null, ['z', 'b', 'a'], tasks)), ['b', ['z', 'a']]);
eq('nothing listed is a task: goes out as written', oneTaskOnly(null, ['y', 'z'], tasks), null);
eq('empty and missing ids are ignored', pair(oneTaskOnly('', ['', null, 'a', undefined, 'b'], tasks)), ['a', ['b']]);
eq('the kept task is the task itself, so its own title is used', oneTaskOnly(null, ['b', 'a'], tasks)?.task?.title, 'Take out the trash');
eq('missing lists do not throw', [oneTaskOnly('a', null as any, tasks), oneTaskOnly('a', ['a', 'b'], null as any)], [null, null]);
eq('left-over tasks are looked at again in ten minutes', ONE_TASK_NEXT_MS, 600000);

console.log(fails ? `${fails} FAILED` : 'all passed');
if (fails) throw new Error(`${fails} failed`);
