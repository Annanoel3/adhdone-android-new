// Free check of "robots and website visits are counted apart from new phones"
// in the sign-up steps (no model call, no network). Run:
// NO_COLOR=1 deno run docs/smart-reminders/signupRead.test.ts
// or: node --experimental-strip-types docs/smart-reminders/signupRead.test.ts
import {
  readSignupSteps, sortDevice, robotWhy, idClockMs, cameBack, stepsWithGaps, utcMs,
  CLOCK_AHEAD_MS, FAST_TAPS, FAST_TAPS_MS, TWO_BUTTONS_MS, REOPEN_MIN_MS, REOPEN_MAX_MS, BATCH_OTHERS, BATCH_MS,
} from '../../base44/shared/signupRead.ts';

let fails = 0;
let passes = 0;
const eq = (name: string, got: unknown, want: unknown) => {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) passes++; else { fails++; console.log(`FAIL ${name}\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`); }
};
const SEC = 1000;
const MIN = 60 * SEC;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const T = Date.UTC(2026, 11, 6, 17, 30, 0);

// A device id the way the app makes one: its own clock in base 36, then
// random letters. Base44 hands times back without a zone marker.
let n = 0;
const idAt = (clockMs: number) => `${clockMs.toString(36)}-t${String(n++).padStart(7, '0')}`;
const at = (ms: number) => new Date(ms).toISOString().replace('Z', '000');
const row = (id: string, ms: number, step: string, page = '/register', props: any = {}) =>
  ({ session_id: id, created_date: at(ms), page, props: { step, ...props } });
// One device's rows from [seconds after its first step, step] pairs.
const dev = (id: string, startMs: number, steps: [number, string][], page = '/register', props: any = {}) =>
  steps.map(([s, step]) => row(id, startMs + s * SEC, step, step === 'login_shown' ? '/login' : page, props));
const link = (id: string) => ({ props: { anon: id } });

// The numbers the sorting runs on.
eq('a clock 2 hours ahead is a test device', CLOCK_AHEAD_MS, 2 * HOUR);
eq('3 taps', FAST_TAPS, 3);
eq('inside 5 seconds', FAST_TAPS_MS, 5 * SEC);
eq('two different buttons inside 2 seconds', TWO_BUTTONS_MS, 2 * SEC);
eq('opened again from 30 seconds', REOPEN_MIN_MS, 30 * SEC);
eq('to 50 seconds after', REOPEN_MAX_MS, 50 * SEC);
eq('3 other new devices', BATCH_OTHERS, 3);
eq('within 5 minutes', BATCH_MS, 5 * MIN);

// The id's clock.
eq('the id starts with the clock that made it', idClockMs(idAt(T)), T);
eq('the id seen on Dec 4 2026 reads as that morning', new Date(idClockMs('mx8p8noc-aaaaaaaa')).toISOString().slice(0, 16), '2026-12-04T08:05');
eq('an owner test id has no clock', Number.isNaN(idClockMs('test-check-0001')), true);
eq('no id, no clock', Number.isNaN(idClockMs('')), true);
eq('times without a zone marker are UTC', utcMs('2026-12-06T17:30:00.000000'), T);

// What was in the record on Dec 9 2026, with made-up ids.
// 1. A person: Facebook, back 104 seconds later, Google, back 86 seconds
//    later, Google again, then gone. No account.
const person = idAt(T);
const personRows = dev(person, T, [[0, 'register_shown'], [2, 'facebook_tapped'], [106, 'register_shown'], [118, 'google_tapped'], [204, 'register_shown'], [207, 'google_tapped']]);
eq('a person trying three times is not a robot', robotWhy(person, personRows, [T]), '');
eq('and is a new phone', sortDevice(person, personRows, false, [T]).kind, 'new_phone');
eq('came back from Facebook, then from Google', cameBack(personRows), [{ button: 'facebook', back_after_s: 104 }, { button: 'google', back_after_s: 86 }]);
eq('steps read with the time between them', stepsWithGaps(personRows), 'register_shown · facebook_tapped +2s · register_shown +2m · google_tapped +12s · register_shown +86s · google_tapped +3s');

// 2. A test device: Facebook, Facebook, Google a second apart.
const fast = idAt(T + 3 * HOUR);
const fastRows = dev(fast, T + 3 * HOUR, [[0, 'register_shown'], [40, 'register_shown'], [41, 'facebook_tapped'], [53, 'register_shown'], [67, 'facebook_tapped'], [68, 'facebook_tapped'], [69.4, 'google_tapped']]);
eq('three taps in 2.4 seconds: a robot', robotWhy(fast, fastRows, [T + 3 * HOUR]), 'taps faster than a person');
// Facebook then Google a second apart: the first tap had already left the page.
const two = idAt(T + 4 * HOUR);
eq('two different buttons a second apart: a robot', robotWhy(two, dev(two, T + 4 * HOUR, [[0, 'facebook_tapped'], [3, 'register_shown'], [18, 'facebook_tapped'], [19, 'google_tapped']]), []), 'taps faster than a person');
const twice = idAt(T + 4 * HOUR + MIN);
eq('the same button twice in a second is a double tap, not a robot', robotWhy(twice, dev(twice, T + 4 * HOUR + MIN, [[0, 'register_shown'], [5, 'google_tapped'], [6, 'google_tapped']]), []), '');
const slow = idAt(T + 4 * HOUR + 2 * MIN);
eq('Google, then Facebook 4 seconds later: a person changing their mind', robotWhy(slow, dev(slow, T + 4 * HOUR + 2 * MIN, [[0, 'register_shown'], [3, 'google_tapped'], [7, 'facebook_tapped']]), []), '');
// The sign-up page opened twice about 40 seconds apart, as the test devices did.
const re = idAt(T + 5 * HOUR);
eq('opened again 39 seconds later: a robot', robotWhy(re, dev(re, T + 5 * HOUR, [[0, 'register_shown'], [39, 'register_shown']]), []), 'opened twice about 40 seconds apart');
eq('and 42 seconds later with a tap after', robotWhy(re, dev(re, T + 5 * HOUR, [[0, 'register_shown'], [42, 'register_shown'], [43, 'facebook_tapped']]), []), 'opened twice about 40 seconds apart');
eq('opened again 72 seconds later: could be anyone', robotWhy(re, dev(re, T + 5 * HOUR, [[0, 'register_shown'], [72, 'register_shown']]), []), '');
eq('opened again 20 seconds later: could be anyone', robotWhy(re, dev(re, T + 5 * HOUR, [[0, 'register_shown'], [20, 'register_shown']]), []), '');
eq('a tap in between is someone coming back from Google', robotWhy(re, dev(re, T + 5 * HOUR, [[0, 'register_shown'], [3, 'google_tapped'], [40, 'register_shown']]), []), '');
// 3. A test device with its clock 3 weeks ahead, one look.
const ahead = idAt(T + 6 * HOUR + 21 * DAY);
const aheadRows = dev(ahead, T + 6 * HOUR, [[0, 'register_shown']]);
eq('clock 3 weeks ahead: a robot', robotWhy(ahead, aheadRows, [T + 6 * HOUR]), 'clock 21 days ahead');
const fewHours = idAt(T + 6 * HOUR + 5 * HOUR);
eq('clock 5 hours ahead: a robot', robotWhy(fewHours, dev(fewHours, T + 6 * HOUR, [[0, 'register_shown']]), []), 'clock 5 hours ahead');
const slightly = idAt(T + 6 * HOUR + 90 * MIN);
eq('clock 90 minutes ahead: not enough to say', robotWhy(slightly, dev(slightly, T + 6 * HOUR, [[0, 'register_shown']]), []), '');
// A phone that first opened the app 40 days ago and is back: its id is older
// than its first row here. Not a robot.
const old = idAt(T - 40 * DAY);
eq('an id older than its first row is a phone that came back', robotWhy(old, dev(old, T, [[0, 'register_shown']]), [T]), '');
// 4. A batch: five brand-new devices inside two minutes, each only looking.
const B = T + 12 * HOUR;
const batchIds = [0, 9, 31, 46, 110].map((s) => ({ id: idAt(B + s * SEC), ms: B + s * SEC }));
const batchRows = batchIds.flatMap((b) => dev(b.id, b.ms, [[0, 'register_shown'], [70, 'register_shown']]));
const batchSeen = batchIds.map((b) => b.ms);
eq('one of five new devices in two minutes: a robot', robotWhy(batchIds[2].id, batchRows.filter((r) => r.session_id === batchIds[2].id), batchSeen), 'arrived in a batch of new devices');
eq('three new devices together is not a batch', robotWhy(batchIds[0].id, batchRows.filter((r) => r.session_id === batchIds[0].id), batchSeen.slice(0, 3)), '');
// One that typed an email is a person whatever its timing.
const typer = idAt(B + 20 * SEC);
const typerRows = dev(typer, B + 20 * SEC, [[0, 'register_shown'], [23, 'email_submitted'], [24, 'code_shown'], [61, 'code_submitted'], [62, 'code_verified']]);
eq('typed an email in the middle of a batch: not a robot', robotWhy(typer, typerRows, [...batchSeen, B + 20 * SEC]), '');
// 5. The log-in page opened once, from before steps said app or website.
const once = idAt(T + DAY);
const onceRows = dev(once, T + DAY, [[0, 'login_shown']]);
eq('log-in page only', sortDevice(once, onceRows, false, [T + DAY]).kind, 'login_page_only');
// 6. Since Dec 9 2026 a step says where it came from.
const web = idAt(T + 2 * DAY);
eq('a browser on the website', sortDevice(web, dev(web, T + 2 * DAY, [[0, 'login_shown']], '/login', { plat: 'web' }), false, []).kind, 'website');
const webSignUp = idAt(T + 2 * DAY + HOUR);
eq('the website, on the sign-up page: still the website', sortDevice(webSignUp, dev(webSignUp, T + 2 * DAY + HOUR, [[0, 'register_shown']], '/register', { plat: 'web' }), false, []).kind, 'website');
const out = idAt(T + 3 * DAY);
const outRows = dev(out, T + 3 * DAY, [[0, 'login_shown']], '/login', { plat: 'android', had: true });
eq('the app showing log-in to a phone that had an account', sortDevice(out, outRows, false, []).kind, 'signed_out_phone');
const outNoMark = idAt(T + 3 * DAY + HOUR);
eq('the app showing log-in, no marker: still a signed-out phone', sortDevice(outNoMark, dev(outNoMark, T + 3 * DAY + HOUR, [[0, 'login_shown']], '/login', { plat: 'ios' }), false, []).kind, 'signed_out_phone');
const fresh = idAt(T + 4 * DAY);
eq('the app on the sign-up page: a new phone', sortDevice(fresh, dev(fresh, T + 4 * DAY, [[0, 'register_shown']], '/register', { plat: 'android' }), false, []).kind, 'new_phone');
const said = idAt(T + 5 * DAY);
eq('a caller that names itself a robot', sortDevice(said, dev(said, T + 5 * DAY, [[0, 'login_shown']], '/login', { plat: 'web', robot: true }), false, []), { kind: 'robot', why: 'says it is one', plat: 'web' });
// Ended up signed in: never a robot, whatever its taps looked like.
eq('signed in after fast taps: a new phone', sortDevice(fast, fastRows, true, []).kind, 'new_phone');

// The whole read. Two real sign-ups: Google, back in 13 seconds, Facebook,
// in; and one by email. One looked twice 5 hours apart.
const viaFacebook = idAt(T - 2 * DAY);
const viaFacebookRows = dev(viaFacebook, T - 2 * DAY, [[0, 'register_shown'], [3, 'google_tapped'], [16, 'register_shown'], [20, 'facebook_tapped']]);
const looker = idAt(T + 8 * DAY);
const lookerRows = [row(looker, T + 8 * DAY, 'register_shown'), row(looker, T + 8 * DAY + 5 * HOUR, 'register_shown')];
const failed = idAt(T + 9 * DAY);
const failedRows = [row(failed, T + 9 * DAY, 'register_shown'), row(failed, T + 9 * DAY + 20 * SEC, 'email_submitted'), row(failed, T + 9 * DAY + 21 * SEC, 'register_error', '/register', { detail: 'User <email> already exists' })];
const steps = [
  ...personRows, ...fastRows, ...aheadRows, ...batchRows, ...typerRows, ...onceRows, ...outRows,
  ...viaFacebookRows, ...lookerRows, ...failedRows,
  row('test-check-0001', T, 'register_error', '', { detail: 'owner check' }),
  { session_id: '', created_date: at(T), page: '/login', props: { step: 'login_shown' } },
];
const read = readSignupSteps(steps.slice().reverse(), [link(typer), link(viaFacebook)]);
eq('every device counted once, owner checks and blank ids left out', read.devices_seen, 14);
eq('robots: 2 by their taps or clock, 5 in the batch', [read.robots.seen, Object.entries(read.robots.why).sort()], [7, [['arrived in a batch of new devices', 5], ['clock 21 days ahead', 1], ['taps faster than a person', 1]]]);
eq('the robot list has them all', read.robot_list.length, 7);
eq('log-in page only', read.login_page_only, { seen: 1, signed_in: 0, by_day: { '2026-12-07': 1 } });
eq('signed-out phones', read.signed_out_phones, { shown_log_in: 1, got_back_in: 0 });
eq('website', read.website, { seen: 0, signed_in: 0 });
eq('new phones seen', read.new_phones.seen, 5);
eq('made an account', read.new_phones.made_account, 2);
eq('tapped Facebook', read.new_phones.tapped_facebook, 2);
eq('tapped Google', read.new_phones.tapped_google, 2);
eq('tapped Apple', read.new_phones.tapped_apple, 0);
eq('typed an email', read.new_phones.typed_email, 2);
eq('got the code screen', read.new_phones.got_the_code_screen, 1);
eq('code accepted', read.new_phones.code_accepted, 1);
eq('only looked', read.new_phones.only_looked, 1);
eq('came back from a button and never got an account', read.new_phones.came_back_from_a_button_without_an_account, 1);
eq('per step, with how many of them made an account', read.new_phones.by_step.google_tapped, { devices: 2, made_account: 1 });
eq('everyone saw the sign-up page', read.new_phones.by_step.register_shown, { devices: 5, made_account: 2 });
eq('error words are kept, robots and owner checks aside', read.errors, { 'register_error: User <email> already exists': 1 });
eq('the list is people only: new phones and the signed-out phone', read.devices.map((d: any) => d.kind).sort(), ['new_phone', 'new_phone', 'new_phone', 'new_phone', 'new_phone', 'signed_out_phone']);
eq('newest first', read.devices[0].first >= read.devices[read.devices.length - 1].first, true);
const fb = read.devices.find((d: any) => d.signed_in && d.came_back);
eq('the one who got in by Facebook after Google sent them back', fb?.came_back, [{ button: 'google', back_after_s: 13 }]);
eq('its steps, oldest first even when the rows arrive newest first', fb?.steps, 'register_shown · google_tapped +3s · register_shown +13s · facebook_tapped +4s');
eq('the looker came back 5 hours later', read.devices.find((d: any) => d.steps.includes('+5h'))?.steps, 'register_shown · register_shown +5h');
eq('no id is ever in what comes back', JSON.stringify(read).includes(person) || JSON.stringify(read).includes(viaFacebook), false);
eq('how it was sorted is said in words', read.how_sorted.length, 5);
eq('before try first existed nobody saw its cards', [read.new_phones.saw_try_first, read.new_phones.reached_sign_up], [0, 5]);

// TRY FIRST (Dec 9 2026): the three cards a new phone sees before sign-up.
const tf1 = idAt(T + 20 * DAY);
const tf1Rows = dev(tf1, T + 20 * DAY, [[0, 'try_shown'], [14, 'try_task'], [19, 'try_when'], [31, 'try_more'], [40, 'try_done'], [41, 'register_shown'], [44, 'google_tapped']], '/start', { plat: 'android' });
const tf2 = idAt(T + 21 * DAY);
const tf2Rows = dev(tf2, T + 21 * DAY, [[0, 'try_shown']], '/start', { plat: 'android' });
const tf3 = idAt(T + 22 * DAY);
const tf3Rows = dev(tf3, T + 22 * DAY, [[0, 'try_shown'], [6, 'try_skipped'], [7, 'register_shown']], '/start', { plat: 'android' });
const tfRobot = idAt(T + 23 * DAY);
const tfRobotRows = dev(tfRobot, T + 23 * DAY, [[0, 'try_shown'], [40, 'try_shown']], '/start', { plat: 'android' });
eq('the try-first cards on the app: a new phone', sortDevice(tf2, tf2Rows, false, []).kind, 'new_phone');
eq('the cards opened twice 40 seconds apart: the test devices again', robotWhy(tfRobot, tfRobotRows, []), 'opened twice about 40 seconds apart');
const read3 = readSignupSteps([...tf1Rows, ...tf2Rows, ...tf3Rows, ...tfRobotRows], [link(tf1)]);
eq('three new phones and a robot', [read3.new_phones.seen, read3.robots.seen], [3, 1]);
eq('all three saw the cards', read3.new_phones.saw_try_first, 3);
eq('one typed a first task, picked when, added more and finished', [read3.new_phones.typed_a_first_task, read3.new_phones.picked_when, read3.new_phones.added_more, read3.new_phones.finished_try_first], [1, 1, 1, 1]);
eq('one skipped', read3.new_phones.skipped_try_first, 1);
eq('two reached the sign-up screen', read3.new_phones.reached_sign_up, 2);
eq('one only looked at the first card; a skip that reached sign-up and left is a look too', read3.new_phones.only_looked, 2);
eq('the one who typed made an account', [read3.new_phones.made_account, read3.new_phones.by_step.try_task], [1, { devices: 1, made_account: 1 }]);
// One more robot in the same read: opened twice 40 seconds apart.
const read2 = readSignupSteps([...steps, ...dev(re, T + 5 * HOUR, [[0, 'register_shown'], [40, 'register_shown']])], [link(typer), link(viaFacebook)]);
eq('it is counted with the robots', [read2.robots.seen, read2.robots.why['opened twice about 40 seconds apart']], [8, 1]);
eq('and not with the new phones', read2.new_phones.seen, 5);
eq('nothing in, nothing out', readSignupSteps([], []).devices_seen, 0);
eq('junk in, nothing out', readSignupSteps(null as any, undefined as any).new_phones.seen, 0);

console.log(fails ? `${fails} FAILED, ${passes} passed` : `all ${passes} passed`);
if (fails) { try { (globalThis as any).Deno?.exit(1); } catch (_) {} try { (globalThis as any).process?.exit(1); } catch (_) {} }
