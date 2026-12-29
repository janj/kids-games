// ok(name, passed, details) prints one line and makes the whole test fail if it didn't pass.
export function ok(name, pass, more = '') {
  console.log(pass ? 'ok  ' : 'FAIL', name, more);
  if (!pass) process.exitCode = 1;
}
