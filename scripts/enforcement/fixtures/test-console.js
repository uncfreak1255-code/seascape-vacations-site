function patchConsoleMethod(methodName) {
  const original = console[methodName];
  const calls = [];
  console[methodName] = (...args) => {
    calls.push(args);
  };

  return {
    calls,
    restore() {
      console[methodName] = original;
    }
  };
}

module.exports = { patchConsoleMethod };
