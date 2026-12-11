import os from "os";
import { spawn } from "child_process";

// Build the command that opens `url`, in `browser` if one is given
// (an app name such as "Firefox" on macOS, a command such as "firefox" on
// Linux/Windows), otherwise in the system default browser. Arguments are passed
// as a list, never through a shell string, so nothing in the URL is run.
// `wait`: the command returns once the URL is handed over, so its exit code
// tells us whether that worked. A browser started directly on Linux keeps
// running, so there we only wait for it to start.
export function openCommand(url, browser, platform = os.platform()) {
  if (platform === "darwin") {
    return { cmd: "open", args: browser ? ["-a", browser, url] : [url], wait: true };
  }
  if (platform === "win32") {
    // `start` is a cmd.exe builtin; the empty "" is the window title.
    const target = browser ? [browser, url] : [url];
    return { cmd: "cmd", args: ["/c", "start", '""', ...target], wait: true };
  }
  if (platform === "linux") {
    return browser
      ? { cmd: browser, args: [url], wait: false }
      : { cmd: "xdg-open", args: [url], wait: true };
  }
  throw new Error(`unsupported platform: ${platform}`);
}

export function openUrl(url, browser) {
  const { cmd, args, wait } = openCommand(url, browser);
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: ["ignore", "ignore", "pipe"],
      detached: !wait,
      windowsVerbatimArguments: cmd === "cmd",
    });
    let stderr = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.once("error", (e) =>
      reject(new Error(`could not run ${cmd}: ${e.message}`)),
    );
    if (wait) {
      child.once("exit", (code) =>
        code === 0
          ? resolve()
          : reject(new Error(stderr.trim() || `${cmd} exited with code ${code}`)),
      );
    } else {
      child.once("spawn", () => {
        child.stderr.destroy();
        child.unref();
        resolve();
      });
    }
  });
}
